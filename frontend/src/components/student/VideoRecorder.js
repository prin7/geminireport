import React, { useState, useRef, useCallback, useEffect } from "react";
import { uploadVideo } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Video, Square, Upload, FileText, RotateCcw, CheckCircle2 } from "lucide-react";

export default function VideoRecorder({ screenId, bloc, theme, saved, onSave, onPending, saving, videoDuration = 120, allowText = false, textCharLimit = 800 }) {
  const [mode, setMode] = useState(null); // null, 'record', 'upload', 'text'
  const [recording, setRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [textValue, setTextValue] = useState("");
  const [timer, setTimer] = useState(videoDuration);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Parse saved value
  useEffect(() => {
    if (saved) {
      if (saved.startsWith("/api/videos/") || saved.startsWith("http")) {
        setVideoUrl(saved);
      } else if (saved.startsWith("TEXT:")) {
        setTextValue(saved.slice(5));
        setMode("text");
      }
    }
  }, [saved]);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = useCallback(async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const file = new File([blob], `video_${screenId}.webm`, { type: "video/webm" });
        await handleUpload(file);
      };

      mediaRecorder.start();
      setRecording(true);
      setTimer(videoDuration);
      timerRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) { mediaRecorder.stop(); setRecording(false); clearInterval(timerRef.current); return 0; }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError("Impossible d'accéder à la caméra. Vérifie les permissions du navigateur.");
    }
  }, [screenId, videoDuration]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [recording]);

  const handleUpload = async (file) => {
    setUploading(true);
    setError("");
    try {
      const res = await uploadVideo(screenId, file);
      const url = res.data.url;
      setVideoUrl(url);
      await onSave(screenId, bloc, theme, "video", url);
    } catch (err) {
      setError("Erreur lors de l'upload. Réessaie.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 200 * 1024 * 1024) { setError("Fichier trop lourd (max 200 Mo)."); return; }
    await handleUpload(file);
  };

  const handleTextSave = () => {
    if (textValue.trim()) {
      onSave(screenId, bloc, theme, "text", `TEXT:${textValue}`);
    }
  };

  const resetVideo = () => { setVideoUrl(""); setMode(null); setTimer(videoDuration); setTextValue(""); };

  // Already saved video
  if (videoUrl && !recording) {
    const fullUrl = videoUrl.startsWith("http") ? videoUrl : `${process.env.REACT_APP_BACKEND_URL}${videoUrl}`;
    return (
      <div className="space-y-4" data-testid="video-saved">
        <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" /> Vidéo enregistrée
        </div>
        <div className="rounded-xl overflow-hidden bg-black">
          <video src={fullUrl} controls className="w-full max-h-[300px]" />
        </div>
        <Button data-testid="video-redo-btn" variant="outline" onClick={resetVideo} className="rounded-full border-slate-200 text-sm">
          <RotateCcw className="w-4 h-4 mr-1" /> Refaire
        </Button>
      </div>
    );
  }

  // Already saved text alternative
  if (mode === "text" && saved && saved.startsWith("TEXT:")) {
    return (
      <div className="space-y-4" data-testid="text-saved">
        <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" /> Réponse texte enregistrée
        </div>
        <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700">{textValue}</div>
        <Button variant="outline" onClick={resetVideo} className="rounded-full border-slate-200 text-sm">
          <RotateCcw className="w-4 h-4 mr-1" /> Modifier
        </Button>
      </div>
    );
  }

  // Mode selection - 3 options side by side
  if (!mode) {
    return (
      <div className="space-y-3" data-testid="video-mode-select">
        <div className={`grid ${allowText ? "grid-cols-3" : "grid-cols-2"} gap-3`}>
          <button data-testid="video-record-mode" onClick={() => setMode("record")}
            className="p-5 rounded-xl border-2 border-slate-200 hover:border-primary hover:bg-indigo-50 transition-all flex flex-col items-center gap-2">
            <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center">
              <Video className="w-5 h-5 text-red-500" />
            </div>
            <span className="text-sm font-medium text-heading">Enregistrer</span>
            <span className="text-xs text-muted">Webcam ({videoDuration}s max)</span>
          </button>
          <button data-testid="video-upload-mode" onClick={() => setMode("upload")}
            className="p-5 rounded-xl border-2 border-slate-200 hover:border-primary hover:bg-indigo-50 transition-all flex flex-col items-center gap-2">
            <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center">
              <Upload className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm font-medium text-heading">Uploader</span>
            <span className="text-xs text-muted">Depuis votre appareil</span>
          </button>
          {allowText && (
            <button data-testid="video-text-mode" onClick={() => setMode("text")}
              className="p-5 rounded-xl border-2 border-slate-200 hover:border-primary hover:bg-indigo-50 transition-all flex flex-col items-center gap-2">
              <div className="w-11 h-11 rounded-full bg-emerald-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-sm font-medium text-heading">Écrire</span>
              <span className="text-xs text-muted">{textCharLimit} car. max</span>
            </button>
          )}
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </div>
    );
  }

  // Text mode
  if (mode === "text") {
    return (
      <div className="space-y-4" data-testid="video-text-panel">
        <p className="text-sm text-muted">Vous préférez écrire ? Pas de souci, développez votre réponse ci-dessous.</p>
        <div className="relative">
          <Textarea data-testid="video-text-input" value={textValue}
            onChange={e => setTextValue(e.target.value.slice(0, textCharLimit))}
            placeholder="Écrivez votre réponse détaillée ici..."
            className="min-h-[150px] rounded-xl bg-slate-50 border-slate-200 resize-none" maxLength={textCharLimit} />
          <span className={`absolute bottom-2 right-3 text-xs ${textValue.length >= textCharLimit ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
            {textValue.length}/{textCharLimit}
          </span>
        </div>
        <div className="flex gap-3">
          <Button data-testid="save-text-btn" onClick={handleTextSave} disabled={!textValue.trim() || saving}
            className="rounded-full bg-primary hover:bg-primary-hover text-white px-8">
            Valider ma réponse
          </Button>
          <Button variant="outline" onClick={() => setMode(null)} className="rounded-full border-slate-200 text-sm">Retour</Button>
        </div>
      </div>
    );
  }

  // Upload mode
  if (mode === "upload") {
    return (
      <div className="space-y-4" data-testid="video-upload-panel">
        <input ref={fileInputRef} type="file" accept="video/*" onChange={handleFileSelect} className="hidden" />
        <div onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-indigo-50 transition-all">
          <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-medium text-heading">Cliquez ici pour choisir votre vidéo</p>
          <p className="text-xs text-muted mt-1">Max {videoDuration} secondes, formats : MP4, WebM, MOV</p>
        </div>
        {uploading && <p className="text-primary text-sm text-center animate-pulse">Upload en cours...</p>}
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <Button variant="outline" onClick={() => setMode(null)} className="rounded-full border-slate-200 text-sm">Retour</Button>
      </div>
    );
  }

  // Record mode
  return (
    <div className="space-y-4" data-testid="video-record-panel">
      <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video">
        <video ref={videoRef} muted className="w-full h-full object-cover" />
        {recording && (
          <div className="absolute top-3 right-3 bg-red-500 text-white text-sm font-mono font-bold px-3 py-1.5 rounded-full flex items-center gap-2">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
          </div>
        )}
      </div>
      <div className="flex gap-3 justify-center">
        {!recording ? (
          <Button data-testid="video-record-start" onClick={startRecording}
            className="rounded-full bg-red-500 hover:bg-red-600 text-white px-8 py-6">
            <Video className="w-5 h-5 mr-2" /> Enregistrer ma vidéo
          </Button>
        ) : (
          <Button data-testid="video-record-stop" onClick={stopRecording}
            className="rounded-full bg-slate-800 hover:bg-slate-700 text-white px-8 py-6">
            <Square className="w-5 h-5 mr-2" /> Arrêter ({Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')})
          </Button>
        )}
      </div>
      {uploading && <p className="text-primary text-sm text-center animate-pulse">Enregistrement en cours...</p>}
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      {!recording && <Button variant="outline" onClick={() => setMode(null)} className="rounded-full border-slate-200 text-sm mx-auto block">Retour</Button>}
    </div>
  );
}
