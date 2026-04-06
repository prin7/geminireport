from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, UploadFile, File, Depends
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import bcrypt
import jwt
import io
import csv
import aiofiles
import subprocess
import asyncio
from datetime import datetime, timezone, timedelta
from pydantic import BaseModel, Field
from typing import List, Optional

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

UPLOAD_DIR = os.environ.get('UPLOAD_DIR', '/app/backend/uploads')
os.makedirs(UPLOAD_DIR, exist_ok=True)

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"
EMERGENT_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# --- Password helpers ---
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

# --- JWT helpers ---
def create_access_token(user_id: str, role: str) -> str:
    payload = {"sub": user_id, "role": role, "exp": datetime.now(timezone.utc) + timedelta(hours=12), "type": "access"}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = payload["sub"]
        role = payload.get("role", "student")
        if role == "admin":
            user = await db.admins.find_one({"id": user_id}, {"_id": 0})
        else:
            user = await db.students.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(request: Request) -> dict:
    user = await get_current_user(request)
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# --- Models ---
class StudentLogin(BaseModel):
    first_name: str
    last_name: str
    group: str = ""

class AdminLogin(BaseModel):
    email: str
    password: str

class ResponseCreate(BaseModel):
    screen_id: str
    bloc: int
    theme: str
    response_type: str
    content: str

class BulkResponseCreate(BaseModel):
    responses: List[ResponseCreate]

class BuddyFeedbackCreate(BaseModel):
    buddy_student_id: str
    video_screen_id: str
    slider_comprehension: int
    slider_valorisation: int
    slider_oral: int
    slider_curiosity: int
    text_feedback: str

# --- AI Analysis helpers ---
async def transcribe_video(filepath: str) -> str:
    """Extract audio from video and transcribe using Whisper"""
    try:
        audio_path = filepath.rsplit(".", 1)[0] + ".mp3"
        proc = await asyncio.create_subprocess_exec(
            "ffmpeg", "-i", filepath, "-vn", "-acodec", "libmp3lame", "-q:a", "4", "-y", audio_path,
            stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE
        )
        await proc.wait()
        if not os.path.exists(audio_path) or os.path.getsize(audio_path) == 0:
            return ""

        from emergentintegrations.llm.openai import OpenAISpeechToText
        stt = OpenAISpeechToText(api_key=EMERGENT_KEY)
        with open(audio_path, "rb") as audio_file:
            response = await stt.transcribe(
                file=audio_file,
                model="whisper-1",
                response_format="json",
                language="fr"
            )
        # Cleanup audio file
        try:
            os.remove(audio_path)
        except Exception:
            pass
        return response.text if response else ""
    except Exception as e:
        logger.error(f"Transcription error: {e}")
        return ""

async def ai_evaluate_response(text: str, screen_id: str, theme: str) -> dict:
    """Evaluate a student response using Gemini"""
    if not text or not EMERGENT_KEY:
        return {"tag": "", "comment": ""}
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"eval_{uuid.uuid4().hex[:8]}",
            system_message="""Tu es une formatrice experte en marketing digital et e-commerce (certification CMDE).
Tu évalues les réponses d'étudiants de Bachelor 3 qui préparent leur Grand Oral.

Pour chaque réponse, tu dois renvoyer EXACTEMENT un JSON avec :
- "tag": un des trois : "sur_la_bonne_piste", "partiel", "a_retravailler"
- "comment": une phrase courte, bienveillante mais honnête, en français, qui aide l'étudiant à progresser.

Critères :
- "sur_la_bonne_piste" : la réponse montre une compréhension claire, avec au moins un exemple ou une application concrète.
- "partiel" : l'idée est là mais reste vague, manque d'exemple concret ou de lien avec la pratique.
- "a_retravailler" : la réponse est hors sujet, trop courte, ou ne montre pas de compréhension du concept.

Réponds UNIQUEMENT avec le JSON, sans markdown, sans backticks."""
        ).with_model("gemini", "gemini-3-flash-preview")

        prompt = f"Thème : {theme}\nÉcran : {screen_id}\n\nRéponse de l'étudiant :\n\"{text}\""
        msg = UserMessage(text=prompt)
        response = await chat.send_message(msg)

        import json
        try:
            result = json.loads(response.strip())
            return {"tag": result.get("tag", ""), "comment": result.get("comment", "")}
        except json.JSONDecodeError:
            return {"tag": "partiel", "comment": response.strip()[:200]}
    except Exception as e:
        logger.error(f"AI evaluation error: {e}")
        return {"tag": "", "comment": ""}

# --- Auth routes ---
@api_router.get("/auth/students-list")
async def get_students_list():
    """Public endpoint: list all pre-registered students for login dropdown"""
    students = await db.students.find({}, {"_id": 0, "id": 1, "first_name": 1, "last_name": 1, "group": 1}).sort("last_name", 1).to_list(200)
    return students

@api_router.post("/auth/student-login")
async def student_login(data: StudentLogin):
    fn = data.first_name.strip().title()
    ln = data.last_name.strip().title()
    existing = await db.students.find_one({"first_name": fn, "last_name": ln}, {"_id": 0})
    if existing:
        token = create_access_token(existing["id"], "student")
        return {**existing, "token": token}
    student = {
        "id": str(uuid.uuid4()),
        "first_name": fn,
        "last_name": ln,
        "group": data.group.strip(),
        "role": "student",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "anti_chatgpt_agreed": False
    }
    await db.students.insert_one(student)
    student.pop("_id", None)
    token = create_access_token(student["id"], "student")
    return {**student, "token": token}

@api_router.post("/auth/admin-login")
async def admin_login(data: AdminLogin):
    admin = await db.admins.find_one({"email": data.email.lower()}, {"_id": 0})
    if not admin or not verify_password(data.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    token = create_access_token(admin["id"], "admin")
    admin_safe = {k: v for k, v in admin.items() if k != "password_hash"}
    return {**admin_safe, "token": token}

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return user

# --- Response routes ---
@api_router.post("/responses")
async def save_response(data: ResponseCreate, user: dict = Depends(get_current_user)):
    if user.get("role") != "student":
        raise HTTPException(status_code=403, detail="Students only")
    doc = {
        "student_id": user["id"],
        "student_name": f"{user['first_name']} {user['last_name']}",
        "group": user.get("group", ""),
        "screen_id": data.screen_id,
        "bloc": data.bloc,
        "theme": data.theme,
        "response_type": data.response_type,
        "content": data.content,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    existing = await db.responses.find_one(
        {"student_id": user["id"], "screen_id": data.screen_id}
    )
    if existing:
        await db.responses.update_one(
            {"student_id": user["id"], "screen_id": data.screen_id},
            {"$set": doc}
        )
    else:
        doc["id"] = str(uuid.uuid4())
        await db.responses.insert_one(doc)
    return {"status": "saved", "screen_id": data.screen_id}

@api_router.post("/responses/bulk")
async def save_bulk_responses(data: BulkResponseCreate, user: dict = Depends(get_current_user)):
    if user.get("role") != "student":
        raise HTTPException(status_code=403, detail="Students only")
    saved = []
    for r in data.responses:
        if not r.content.strip():
            continue
        doc = {
            "student_id": user["id"],
            "student_name": f"{user['first_name']} {user['last_name']}",
            "group": user.get("group", ""),
            "screen_id": r.screen_id,
            "bloc": r.bloc,
            "theme": r.theme,
            "response_type": r.response_type,
            "content": r.content,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        existing = await db.responses.find_one(
            {"student_id": user["id"], "screen_id": r.screen_id}
        )
        if existing:
            await db.responses.update_one(
                {"student_id": user["id"], "screen_id": r.screen_id},
                {"$set": doc}
            )
        else:
            doc["id"] = str(uuid.uuid4())
            await db.responses.insert_one(doc)
        saved.append(r.screen_id)
    return {"status": "saved", "screens": saved}

@api_router.get("/responses/mine")
async def get_my_responses(user: dict = Depends(get_current_user)):
    responses = await db.responses.find({"student_id": user["id"]}, {"_id": 0}).to_list(1000)
    return responses

@api_router.post("/responses/agree-rules")
async def agree_rules(user: dict = Depends(get_current_user)):
    await db.students.update_one({"id": user["id"]}, {"$set": {"anti_chatgpt_agreed": True}})
    return {"status": "agreed"}

# --- AI Analysis routes ---
@api_router.post("/ai/evaluate")
async def ai_evaluate(data: ResponseCreate, user: dict = Depends(get_current_user)):
    """Evaluate a text response using AI"""
    result = await ai_evaluate_response(data.content, data.screen_id, data.theme)
    # Store AI evaluation
    if result["tag"]:
        await db.ai_evaluations.update_one(
            {"student_id": user["id"], "screen_id": data.screen_id},
            {"$set": {
                "student_id": user["id"],
                "screen_id": data.screen_id,
                "tag": result["tag"],
                "comment": result["comment"],
                "timestamp": datetime.now(timezone.utc).isoformat()
            }},
            upsert=True
        )
    return result

@api_router.get("/ai/evaluations/mine")
async def get_my_evaluations(user: dict = Depends(get_current_user)):
    evals = await db.ai_evaluations.find({"student_id": user["id"]}, {"_id": 0}).to_list(1000)
    return evals

@api_router.get("/ai/evaluations")
async def admin_get_evaluations(
    student_id: Optional[str] = None,
    user: dict = Depends(require_admin)
):
    query = {}
    if student_id:
        query["student_id"] = student_id
    evals = await db.ai_evaluations.find(query, {"_id": 0}).to_list(5000)
    return evals

@api_router.post("/ai/transcribe/{screen_id}")
async def transcribe_video_endpoint(screen_id: str, user: dict = Depends(get_current_user)):
    """Transcribe a previously uploaded video"""
    response = await db.responses.find_one(
        {"student_id": user["id"], "screen_id": screen_id, "response_type": "video"},
        {"_id": 0}
    )
    if not response:
        raise HTTPException(status_code=404, detail="Video not found")
    video_url = response["content"]
    filename = video_url.split("/")[-1]
    filepath = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Video file not found on disk")
    transcript = await transcribe_video(filepath)
    eval_result = None
    if transcript:
        await db.transcriptions.update_one(
            {"student_id": user["id"], "screen_id": screen_id},
            {"$set": {
                "student_id": user["id"],
                "screen_id": screen_id,
                "transcript": transcript,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }},
            upsert=True
        )
        # Also run AI evaluation on transcript
        eval_result = await ai_evaluate_response(transcript, screen_id, response.get("theme", ""))
        if eval_result["tag"]:
            await db.ai_evaluations.update_one(
                {"student_id": user["id"], "screen_id": screen_id},
                {"$set": {
                    "student_id": user["id"],
                    "screen_id": screen_id,
                    "tag": eval_result["tag"],
                    "comment": eval_result["comment"],
                    "source": "video_transcript",
                    "timestamp": datetime.now(timezone.utc).isoformat()
                }},
                upsert=True
            )
    return {"transcript": transcript, "evaluation": eval_result if transcript else None}

# --- Video upload ---
@api_router.post("/videos/upload")
async def upload_video(
    screen_id: str,
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user)
):
    if user.get("role") != "student":
        raise HTTPException(status_code=403, detail="Students only")
    ext = file.filename.split(".")[-1] if "." in file.filename else "webm"
    filename = f"{user['id']}_{screen_id}_{uuid.uuid4().hex[:8]}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    async with aiofiles.open(filepath, 'wb') as out:
        content = await file.read()
        await out.write(content)
    video_url = f"/api/videos/{filename}"
    return {"url": video_url, "filename": filename}

@api_router.get("/videos/{filename}")
async def serve_video(filename: str):
    filepath = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Video not found")
    ext = filename.split(".")[-1]
    media_types = {"webm": "video/webm", "mp4": "video/mp4", "mov": "video/quicktime"}
    media_type = media_types.get(ext, "video/webm")

    async def stream():
        async with aiofiles.open(filepath, 'rb') as f:
            while chunk := await f.read(65536):
                yield chunk

    return StreamingResponse(stream(), media_type=media_type)

# --- Buddy routes ---
@api_router.post("/buddy/feedback")
async def save_buddy_feedback(data: BuddyFeedbackCreate, user: dict = Depends(get_current_user)):
    doc = {
        "id": str(uuid.uuid4()),
        "reviewer_id": user["id"],
        "reviewer_name": f"{user.get('first_name', '')} {user.get('last_name', '')}",
        "buddy_student_id": data.buddy_student_id,
        "video_screen_id": data.video_screen_id,
        "slider_comprehension": data.slider_comprehension,
        "slider_valorisation": data.slider_valorisation,
        "slider_oral": data.slider_oral,
        "slider_curiosity": data.slider_curiosity,
        "text_feedback": data.text_feedback,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.buddy_feedbacks.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.get("/buddy/feedback/{student_id}")
async def get_buddy_feedback(student_id: str):
    feedbacks = await db.buddy_feedbacks.find({"buddy_student_id": student_id}, {"_id": 0}).to_list(100)
    return feedbacks

@api_router.get("/buddy/students")
async def get_students_for_buddy(user: dict = Depends(get_current_user)):
    students = await db.students.find({"id": {"$ne": user["id"]}}, {"_id": 0, "id": 1, "first_name": 1, "last_name": 1}).to_list(100)
    return students

# --- Admin routes ---
@api_router.get("/admin/students")
async def admin_get_students(user: dict = Depends(require_admin)):
    students = await db.students.find({}, {"_id": 0}).to_list(200)
    for s in students:
        responses = await db.responses.find({"student_id": s["id"]}, {"_id": 0}).to_list(1000)
        s["response_count"] = len(responses)
        screen_ids = {r["screen_id"] for r in responses}
        total_screens = 30
        s["progress"] = min(round(len(screen_ids) / total_screens * 100), 100)
        s["responses_by_bloc"] = {}
        for r in responses:
            bloc = r.get("bloc", 0)
            if bloc not in s["responses_by_bloc"]:
                s["responses_by_bloc"][bloc] = 0
            s["responses_by_bloc"][bloc] += 1
        axis_scores = {"strategy": [], "campaign": [], "pilotage": [], "oral": []}
        for r in responses:
            theme = r.get("theme", "")
            if r.get("response_type") in ["slider", "choice_slider", "slider_text"]:
                try:
                    import json as json_mod
                    parsed = json_mod.loads(r["content"])
                    if isinstance(parsed, dict) and "slider" in parsed:
                        val = int(parsed["slider"])
                    else:
                        val = int(r["content"])
                except (ValueError, TypeError):
                    try:
                        val = int(r["content"])
                    except (ValueError, TypeError):
                        continue
                if theme in ["Recommandation stratégique", "Persona", "Parcours client"]:
                    axis_scores["strategy"].append(val)
                elif theme in ["Campagne 360", "UX/UI"]:
                    axis_scores["campaign"].append(val)
                elif theme in ["KPIs", "Outils collaboratifs", "RSE"]:
                    axis_scores["pilotage"].append(val)
        buddy_fb = await db.buddy_feedbacks.find({"buddy_student_id": s["id"]}, {"_id": 0}).to_list(100)
        for fb in buddy_fb:
            axis_scores["oral"].append(fb.get("slider_oral", 3))
        s["axis_scores"] = {
            k: round(sum(v) / len(v), 1) if v else 0
            for k, v in axis_scores.items()
        }
        # AI evaluations
        ai_evals = await db.ai_evaluations.find({"student_id": s["id"]}, {"_id": 0}).to_list(100)
        s["ai_evaluations"] = ai_evals
    return students

@api_router.get("/admin/responses")
async def admin_get_responses(
    student_id: Optional[str] = None,
    bloc: Optional[int] = None,
    theme: Optional[str] = None,
    response_type: Optional[str] = None,
    user: dict = Depends(require_admin)
):
    query = {}
    if student_id:
        query["student_id"] = student_id
    if bloc is not None:
        query["bloc"] = bloc
    if theme:
        query["theme"] = theme
    if response_type:
        query["response_type"] = response_type
    responses = await db.responses.find(query, {"_id": 0}).to_list(5000)
    return responses

@api_router.get("/admin/buddy-feedbacks")
async def admin_get_buddy_feedbacks(user: dict = Depends(require_admin)):
    feedbacks = await db.buddy_feedbacks.find({}, {"_id": 0}).to_list(1000)
    return feedbacks

@api_router.get("/admin/transcriptions")
async def admin_get_transcriptions(
    student_id: Optional[str] = None,
    user: dict = Depends(require_admin)
):
    query = {}
    if student_id:
        query["student_id"] = student_id
    transcriptions = await db.transcriptions.find(query, {"_id": 0}).to_list(1000)
    return transcriptions

@api_router.post("/admin/student-summary/{student_id}")
async def generate_student_summary(student_id: str, user: dict = Depends(require_admin)):
    """Generate an AI summary/profile for a student based on all their responses"""
    student = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    responses = await db.responses.find({"student_id": student_id}, {"_id": 0}).to_list(1000)
    ai_evals = await db.ai_evaluations.find({"student_id": student_id}, {"_id": 0}).to_list(100)
    buddy_fb = await db.buddy_feedbacks.find({"buddy_student_id": student_id}, {"_id": 0}).to_list(100)
    transcriptions = await db.transcriptions.find({"student_id": student_id}, {"_id": 0}).to_list(100)

    if not responses:
        return {"summary": "", "error": "Aucune réponse trouvée pour cet étudiant."}

    # Build context for AI
    response_texts = []
    for r in responses:
        content = r.get("content", "")
        if r.get("response_type") == "video":
            # Check if we have a transcription
            trans = next((t for t in transcriptions if t.get("screen_id") == r.get("screen_id")), None)
            if trans:
                content = f"[Vidéo transcrite] {trans.get('transcript', '')}"
            else:
                content = "[Vidéo enregistrée, pas encore transcrite]"
        elif content.startswith("TEXT:"):
            content = content[5:]
        response_texts.append(f"- Bloc {r.get('bloc')}, Thème: {r.get('theme')}, Écran: {r.get('screen_id')}, Type: {r.get('response_type')}\n  Réponse: {content[:500]}")

    eval_texts = []
    for e in ai_evals:
        eval_texts.append(f"- {e.get('screen_id')}: {e.get('tag')} — {e.get('comment', '')}")

    buddy_texts = []
    for fb in buddy_fb:
        buddy_texts.append(f"- De {fb.get('reviewer_name')}: Compréhension {fb.get('slider_comprehension')}/5, Valorisation {fb.get('slider_valorisation')}/5, Oral {fb.get('slider_oral')}/5, Curiosité {fb.get('slider_curiosity')}/5. Commentaire: {fb.get('text_feedback', '')}")

    # Compute axis scores
    axis_scores = {"strategy": [], "campaign": [], "pilotage": [], "oral": []}
    import json as json_mod
    for r in responses:
        theme = r.get("theme", "")
        if r.get("response_type") in ["slider", "choice_slider", "slider_text"]:
            try:
                parsed = json_mod.loads(r["content"])
                if isinstance(parsed, dict) and "slider" in parsed:
                    val = int(parsed["slider"])
                else:
                    val = int(r["content"])
            except (ValueError, TypeError):
                try:
                    val = int(r["content"])
                except (ValueError, TypeError):
                    continue
            if theme in ["Recommandation stratégique", "Persona", "Parcours client"]:
                axis_scores["strategy"].append(val)
            elif theme in ["Campagne 360", "UX/UI"]:
                axis_scores["campaign"].append(val)
            elif theme in ["KPIs", "Outils collaboratifs", "RSE"]:
                axis_scores["pilotage"].append(val)
    for fb in buddy_fb:
        axis_scores["oral"].append(fb.get("slider_oral", 3))

    scores_text = ""
    for k, v in axis_scores.items():
        avg = round(sum(v) / len(v), 1) if v else "N/A"
        label = {"strategy": "Stratégie (B1)", "campaign": "Campagne (B2)", "pilotage": "Pilotage (B3)", "oral": "Oral"}.get(k, k)
        scores_text += f"  - {label}: {avg}/5\n"

    context = f"""Étudiant : {student.get('first_name')} {student.get('last_name')} ({student.get('group', 'pas de groupe')})
Nombre de réponses : {len(responses)}
Progression : {min(round(len(set(r['screen_id'] for r in responses)) / 30 * 100), 100)}%

SCORES PAR AXE :
{scores_text}

RÉPONSES DE L'ÉTUDIANT :
{chr(10).join(response_texts[:30])}

ÉVALUATIONS IA DES RÉPONSES :
{chr(10).join(eval_texts) if eval_texts else "Aucune évaluation IA disponible."}

FEEDBACKS BUDDY REÇUS :
{chr(10).join(buddy_texts) if buddy_texts else "Aucun feedback buddy reçu."}"""

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"summary_{uuid.uuid4().hex[:8]}",
            system_message="""Tu es Princia, formatrice experte en marketing digital, qui prépare des feedbacks individualisés pour tes étudiants de Bachelor 3 avant l'atelier du Grand Oral.

À partir des données de l'étudiant (réponses, scores, évaluations IA, feedbacks buddy), génère un RÉSUMÉ STRUCTURÉ en JSON avec exactement ces champs :

{
  "profil_global": "1-2 phrases sur le profil général de l'étudiant (forces dominantes, posture)",
  "points_forts": ["point fort 1", "point fort 2", "point fort 3"],
  "axes_fragiles": ["axe fragile 1", "axe fragile 2"],
  "conseil_atelier": "1-2 phrases : ce que tu recommandes de travailler EN PRIORITÉ pendant l'atelier de cet après-midi",
  "note_jury": "1 phrase : ce que le jury remarquerait en positif et en négatif si l'oral était maintenant",
  "score_pret": 1-5
}

Règles :
- Sois bienveillante mais honnête. Pas de complaisance.
- Base-toi sur les RÉPONSES RÉELLES, pas sur les auto-évaluations seules.
- Si les réponses texte sont vagues ou courtes, note-le.
- score_pret = 1 (pas du tout prêt) à 5 (prêt pour le jury).
- Réponds UNIQUEMENT avec le JSON, sans markdown, sans backticks."""
        ).with_model("gemini", "gemini-3-flash-preview")

        prompt = f"Voici les données de l'étudiant à analyser :\n\n{context}"
        msg = UserMessage(text=prompt)
        response_text = await chat.send_message(msg)

        try:
            summary_data = json_mod.loads(response_text.strip())
        except json_mod.JSONDecodeError:
            summary_data = {"profil_global": response_text.strip()[:500], "points_forts": [], "axes_fragiles": [], "conseil_atelier": "", "note_jury": "", "score_pret": 3}

        # Store summary
        await db.student_summaries.update_one(
            {"student_id": student_id},
            {"$set": {
                "student_id": student_id,
                "student_name": f"{student.get('first_name')} {student.get('last_name')}",
                "summary": summary_data,
                "generated_at": datetime.now(timezone.utc).isoformat()
            }},
            upsert=True
        )

        return {"summary": summary_data, "generated_at": datetime.now(timezone.utc).isoformat()}
    except Exception as e:
        logger.error(f"Summary generation error: {e}")
        return {"summary": None, "error": str(e)}

@api_router.get("/admin/student-summary/{student_id}")
async def get_student_summary(student_id: str, user: dict = Depends(require_admin)):
    """Get the previously generated summary for a student"""
    summary = await db.student_summaries.find_one({"student_id": student_id}, {"_id": 0})
    if not summary:
        return {"summary": None}
    return summary

@api_router.get("/admin/all-summaries")
async def get_all_summaries(user: dict = Depends(require_admin)):
    """Get all generated student summaries"""
    summaries = await db.student_summaries.find({}, {"_id": 0}).to_list(200)
    return summaries

@api_router.get("/admin/export/csv")
async def admin_export_csv(user: dict = Depends(require_admin)):
    responses = await db.responses.find({}, {"_id": 0}).to_list(10000)
    ai_evals = await db.ai_evaluations.find({}, {"_id": 0}).to_list(10000)
    eval_map = {(e["student_id"], e["screen_id"]): e for e in ai_evals}

    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=[
        "student_id", "student_name", "group", "screen_id", "bloc", "theme",
        "response_type", "content", "ai_tag", "ai_comment", "timestamp"
    ])
    writer.writeheader()
    for r in responses:
        ev = eval_map.get((r.get("student_id", ""), r.get("screen_id", "")), {})
        writer.writerow({
            "student_id": r.get("student_id", ""),
            "student_name": r.get("student_name", ""),
            "group": r.get("group", ""),
            "screen_id": r.get("screen_id", ""),
            "bloc": r.get("bloc", ""),
            "theme": r.get("theme", ""),
            "response_type": r.get("response_type", ""),
            "content": r.get("content", ""),
            "ai_tag": ev.get("tag", ""),
            "ai_comment": ev.get("comment", ""),
            "timestamp": r.get("timestamp", "")
        })
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=cmde_responses_export.csv"}
    )

# --- Health ---
@api_router.get("/")
async def root():
    return {"message": "CMDE E-Learning API"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Seed admin ---
@app.on_event("startup")
async def startup():
    await db.students.create_index("id", unique=True)
    await db.admins.create_index("email", unique=True)
    await db.responses.create_index([("student_id", 1), ("screen_id", 1)])
    await db.buddy_feedbacks.create_index("buddy_student_id")
    await db.ai_evaluations.create_index([("student_id", 1), ("screen_id", 1)])
    await db.transcriptions.create_index([("student_id", 1), ("screen_id", 1)])
    await db.student_summaries.create_index("student_id", unique=True)

    admin_email = os.environ.get("ADMIN_EMAIL", "princia@cmde.fr")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Princia2026!")
    existing = await db.admins.find_one({"email": admin_email})
    if not existing:
        await db.admins.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "name": "Princia",
            "role": "admin",
            "password_hash": hash_password(admin_password),
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info(f"Admin seeded: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.admins.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        logger.info("Admin password updated")

    # Seed students
    students_list = [
        ("Lina", "Amar"), ("Shaina", "Assaf"), ("Ivan", "Bakari"),
        ("Yassine", "Belkouki"), ("Nermine", "Ben Youssef"), ("Finda", "Camara"),
        ("Sloann", "Chernikh"), ("Zohra", "El Kassmi"), ("Abdallah", "Habchi"),
        ("Yassine", "Habchi"), ("Imene", "Kernani"), ("Elise", "Legré Zié"),
        ("Ishvan", "Louvois"), ("Lina", "Makni"), ("Amira", "Miloudi"),
        ("Rayan", "Nessar"), ("Samara", "Ouaghlani"), ("Youssef", "Souai"),
        ("Ahmed", "Tou"), ("Lina", "Atif")
    ]
    for fn, ln in students_list:
        existing_student = await db.students.find_one({"first_name": fn, "last_name": ln})
        if not existing_student:
            await db.students.insert_one({
                "id": str(uuid.uuid4()),
                "first_name": fn,
                "last_name": ln,
                "group": "CMDE B3",
                "role": "student",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "anti_chatgpt_agreed": False
            })
    logger.info(f"Students seeded: {len(students_list)} entries checked")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
