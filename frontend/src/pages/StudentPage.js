import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { SCREENS, BLOCS, MILESTONES, getSliderFeedback } from "@/data/screens";
import { saveResponse, getMyResponses, agreeRules, uploadVideo, getStudentsForBuddy, saveBuddyFeedback, getBuddyFeedback } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import ScreenSlider from "@/components/student/ScreenSlider";
import VideoRecorder from "@/components/student/VideoRecorder";
import RadarSynthesis from "@/components/student/RadarSynthesis";
import { LogOut, ChevronRight, ChevronLeft, Clock, CheckCircle2, AlertTriangle, Video, Target } from "lucide-react";

export default function StudentPage() {
  const { user, logout } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState({});
  const [saving, setSaving] = useState(false);
  const [buddyStudents, setBuddyStudents] = useState([]);
  const [buddyFeedbacks, setBuddyFeedbacks] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const screen = SCREENS[currentStep];
  const totalScreens = SCREENS.length;
  const answeredScreens = Object.keys(responses).length;
  const progressPercent = Math.round((answeredScreens / (totalScreens - 3)) * 100); // exclude info screens

  useEffect(() => {
    getMyResponses().then((res) => {
      const map = {};
      res.data.forEach((r) => { map[r.screen_id] = r.content; });
      setResponses(map);
      setLoaded(true);
    }).catch(() => setLoaded(true));
    getStudentsForBuddy().then((res) => setBuddyStudents(res.data)).catch(() => {});
    if (user?.id) {
      getBuddyFeedback(user.id).then((res) => setBuddyFeedbacks(res.data)).catch(() => {});
    }
  }, [user?.id]);

  const handleSave = useCallback(async (screenId, bloc, theme, responseType, content) => {
    setSaving(true);
    try {
      await saveResponse({ screen_id: screenId, bloc, theme, response_type: responseType, content });
      setResponses((prev) => ({ ...prev, [screenId]: content }));
    } catch (e) {
      console.error("Save error:", e);
    } finally {
      setSaving(false);
    }
  }, []);

  const goNext = () => { if (currentStep < totalScreens - 1) setCurrentStep(currentStep + 1); };
  const goPrev = () => { if (currentStep > 0) setCurrentStep(currentStep - 1); };

  const canProceed = () => {
    if (!screen) return false;
    if (screen.type === "info") return true;
    if (screen.type === "checkbox") return responses[screen.id];
    return !!responses[screen.id];
  };

  const currentBloc = BLOCS.find((b) => b.id === screen?.bloc);

  // Milestone status check
  const getMilestoneStatus = (milestone) => {
    return milestone.checkScreens.some((sid) => responses[sid]);
  };

  if (!loaded) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="animate-pulse text-muted">Chargement de ton parcours...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page flex flex-col" data-testid="student-dashboard">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Target className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-heading font-semibold text-sm text-heading">Grand Oral CMDE</p>
              <p className="text-xs text-muted">{user?.first_name} {user?.last_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
              {progressPercent}%
            </span>
            <button onClick={logout} className="text-muted hover:text-heading transition-colors" data-testid="logout-btn">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 pb-2">
          <Progress value={progressPercent} className="h-2 bg-slate-100" data-testid="progress-bar" />
        </div>
      </header>

      {/* Milestones bar */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 py-2 flex gap-3 overflow-x-auto">
          {MILESTONES.map((m) => {
            const done = getMilestoneStatus(m);
            return (
              <div
                key={m.id}
                data-testid={`milestone-${m.id}`}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full shrink-0 ${
                  done ? "bg-success/10 text-success" : "bg-slate-100 text-muted"
                }`}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                <span className="font-medium">{m.label}</span>
                <span className="opacity-60">({m.deadline})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        {/* Bloc indicator */}
        <div className="mb-6">
          <span
            className="inline-flex items-center text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
            style={{ backgroundColor: `${currentBloc?.color}15`, color: currentBloc?.color }}
          >
            Bloc {screen.bloc} - {currentBloc?.label}
          </span>
          <span className="text-xs text-muted ml-3">
            Écran {currentStep + 1}/{totalScreens}
          </span>
        </div>

        {/* Screen content card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 mb-6">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-heading mb-4" data-testid="screen-title">
            {screen.title}
          </h2>

          {screen.content.map((text, i) => (
            <p key={i} className="text-body leading-relaxed mb-2">{text}</p>
          ))}

          {/* Milestone hint */}
          {screen.milestoneHint && (
            <div className="flex items-center gap-2 text-sm bg-accent/10 text-accent-foreground px-4 py-2.5 rounded-xl mt-4 border border-accent/20">
              <Clock className="w-4 h-4 text-accent shrink-0" />
              <span className="font-medium">{screen.milestoneHint}</span>
            </div>
          )}

          {/* Anti-ChatGPT reminder */}
          {screen.antiChatgptReminder && (
            <div className="flex items-center gap-2 text-xs text-muted mt-3 bg-slate-50 px-3 py-2 rounded-lg">
              <AlertTriangle className="w-3.5 h-3.5 text-secondary shrink-0" />
              Tes mots à toi, pas ceux d'un chatbot.
            </div>
          )}

          {/* SCREEN TYPES */}
          <div className="mt-6">
            <ScreenContent
              screen={screen}
              responses={responses}
              onSave={handleSave}
              saving={saving}
              buddyStudents={buddyStudents}
              buddyFeedbacks={buddyFeedbacks}
              userId={user?.id}
            />
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            data-testid="prev-btn"
            variant="outline"
            onClick={goPrev}
            disabled={currentStep === 0}
            className="rounded-full px-6 border-slate-200"
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Précédent
          </Button>

          {currentStep < totalScreens - 1 ? (
            <Button
              data-testid="next-btn"
              onClick={goNext}
              disabled={!canProceed() && screen.type !== "info"}
              className="rounded-full px-6 bg-primary hover:bg-primary-hover text-white"
            >
              Suivant <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <div className="text-sm text-success font-semibold flex items-center gap-2" data-testid="completed-msg">
              <CheckCircle2 className="w-5 h-5" /> Parcours terminé !
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function ScreenContent({ screen, responses, onSave, saving, buddyStudents, buddyFeedbacks, userId }) {
  const savedValue = responses[screen.id] || "";

  switch (screen.type) {
    case "info":
      return null;

    case "checkbox":
      return <CheckboxScreen screen={screen} saved={savedValue} onSave={onSave} />;

    case "choice_slider":
      return <ChoiceSliderScreen screen={screen} saved={savedValue} onSave={onSave} saving={saving} />;

    case "slider":
      return <SingleSliderScreen screen={screen} saved={savedValue} onSave={onSave} saving={saving} />;

    case "multi_slider":
      return <MultiSliderScreen screen={screen} saved={savedValue} onSave={onSave} saving={saving} />;

    case "text":
      return <TextScreen screen={screen} saved={savedValue} onSave={onSave} saving={saving} />;

    case "video":
      return <VideoScreen screen={screen} saved={savedValue} onSave={onSave} saving={saving} />;

    case "slider_text":
      return <SliderTextScreen screen={screen} saved={savedValue} onSave={onSave} saving={saving} />;

    case "video_select":
      return <VideoSelectScreen screen={screen} responses={responses} saved={savedValue} onSave={onSave} saving={saving} />;

    case "buddy_feedback":
      return <BuddyFeedbackScreen screen={screen} buddyStudents={buddyStudents} onSave={onSave} saving={saving} userId={userId} />;

    case "radar_choice":
      return <RadarSynthesis screen={screen} responses={responses} saved={savedValue} onSave={onSave} saving={saving} buddyFeedbacks={buddyFeedbacks} />;

    default:
      return <p className="text-muted">Type d'écran non reconnu.</p>;
  }
}

function CheckboxScreen({ screen, saved, onSave }) {
  const [checked, setChecked] = useState(!!saved);
  const handleCheck = async (val) => {
    setChecked(val);
    if (val) {
      await agreeRules();
      onSave(screen.id, screen.bloc, screen.theme, "checkbox", "agreed");
    }
  };
  return (
    <div className="flex items-start gap-3 p-4 bg-secondary/5 border border-secondary/20 rounded-xl">
      <Checkbox
        data-testid="anti-chatgpt-checkbox"
        checked={checked}
        onCheckedChange={handleCheck}
        className="mt-0.5 h-5 w-5 border-secondary data-[state=checked]:bg-secondary"
      />
      <label className="text-sm font-medium text-heading cursor-pointer leading-relaxed">
        {screen.checkboxLabel}
      </label>
    </div>
  );
}

function ChoiceSliderScreen({ screen, saved, onSave, saving }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [choice, setChoice] = useState(parsed.choice || "");
  const [slider, setSlider] = useState(parsed.slider || 3);
  const [showFeedback, setShowFeedback] = useState(!!saved);

  const handleSave = () => {
    const content = JSON.stringify({ choice, slider });
    onSave(screen.id, screen.bloc, screen.theme, "choice_slider", content);
    setShowFeedback(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-heading mb-3">{screen.choiceQuestion}</p>
        <div className="flex flex-wrap gap-2">
          {screen.choices.map((c) => (
            <button
              key={c}
              data-testid={`choice-${c}`}
              onClick={() => setChoice(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                choice === c
                  ? "bg-primary text-white shadow-md"
                  : "bg-slate-100 text-body hover:bg-slate-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <ScreenSlider
        label={screen.sliderLabel}
        value={slider}
        onChange={setSlider}
        min={screen.sliderMin}
        max={screen.sliderMax}
      />
      {showFeedback && <SliderFeedback value={slider} />}
      <Button
        data-testid="save-btn"
        onClick={handleSave}
        disabled={!choice || saving}
        className="rounded-full bg-primary hover:bg-primary-hover text-white px-8"
      >
        {saving ? "Enregistrement..." : saved ? "Mettre à jour" : "Valider"}
      </Button>
    </div>
  );
}

function SingleSliderScreen({ screen, saved, onSave, saving }) {
  const [slider, setSlider] = useState(saved ? parseInt(saved) || 3 : 3);
  const [showFeedback, setShowFeedback] = useState(!!saved);

  const handleSave = () => {
    onSave(screen.id, screen.bloc, screen.theme, "slider", String(slider));
    setShowFeedback(true);
  };

  return (
    <div className="space-y-6">
      <ScreenSlider label={screen.sliderLabel} value={slider} onChange={setSlider} min={screen.sliderMin} max={screen.sliderMax} />
      {showFeedback && <SliderFeedback value={slider} />}
      <Button data-testid="save-btn" onClick={handleSave} disabled={saving} className="rounded-full bg-primary hover:bg-primary-hover text-white px-8">
        {saving ? "Enregistrement..." : saved ? "Mettre à jour" : "Valider"}
      </Button>
    </div>
  );
}

function MultiSliderScreen({ screen, saved, onSave, saving }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [values, setValues] = useState(
    screen.sliders.reduce((acc, s) => ({ ...acc, [s.key]: parsed[s.key] || 3 }), {})
  );
  const [showFeedback, setShowFeedback] = useState(!!saved);

  const handleSave = () => {
    onSave(screen.id, screen.bloc, screen.theme, "slider", JSON.stringify(values));
    setShowFeedback(true);
  };

  return (
    <div className="space-y-6">
      {screen.sliders.map((s) => (
        <ScreenSlider
          key={s.key}
          label={s.label}
          value={values[s.key]}
          onChange={(v) => setValues((prev) => ({ ...prev, [s.key]: v }))}
          min={s.min}
          max={s.max}
        />
      ))}
      {showFeedback && <SliderFeedback value={Math.round(Object.values(values).reduce((a, b) => a + b, 0) / Object.values(values).length)} />}
      <Button data-testid="save-btn" onClick={handleSave} disabled={saving} className="rounded-full bg-primary hover:bg-primary-hover text-white px-8">
        {saving ? "Enregistrement..." : saved ? "Mettre à jour" : "Valider"}
      </Button>
    </div>
  );
}

function TextScreen({ screen, saved, onSave, saving }) {
  const [text, setText] = useState(saved || "");
  const charLimit = screen.charLimit || 300;

  const handleSave = () => {
    onSave(screen.id, screen.bloc, screen.theme, "text", text);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Textarea
          data-testid="text-input"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, charLimit))}
          placeholder="Écris ta réponse ici..."
          className="min-h-[120px] rounded-xl bg-slate-50 border-slate-200 focus:bg-white resize-none"
          maxLength={charLimit}
        />
        <span className={`absolute bottom-2 right-3 text-xs ${text.length >= charLimit ? 'text-secondary font-semibold' : 'text-muted'}`}>
          {text.length}/{charLimit}
        </span>
      </div>
      <Button data-testid="save-btn" onClick={handleSave} disabled={!text.trim() || saving} className="rounded-full bg-primary hover:bg-primary-hover text-white px-8">
        {saving ? "Enregistrement..." : saved ? "Mettre à jour" : "Valider"}
      </Button>
    </div>
  );
}

function VideoScreen({ screen, saved, onSave, saving }) {
  return (
    <VideoRecorder
      screenId={screen.id}
      bloc={screen.bloc}
      theme={screen.theme}
      saved={saved}
      onSave={onSave}
      saving={saving}
    />
  );
}

function SliderTextScreen({ screen, saved, onSave, saving }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [slider, setSlider] = useState(parsed.slider || 3);
  const [text, setText] = useState(parsed.text || "");
  const charLimit = screen.charLimit || 280;
  const [showFeedback, setShowFeedback] = useState(!!saved);

  const handleSave = () => {
    onSave(screen.id, screen.bloc, screen.theme, "slider_text", JSON.stringify({ slider, text }));
    setShowFeedback(true);
  };

  return (
    <div className="space-y-6">
      <ScreenSlider label={screen.sliderLabel} value={slider} onChange={setSlider} min={screen.sliderMin} max={screen.sliderMax} />
      {showFeedback && <SliderFeedback value={slider} />}
      <div>
        <p className="text-sm font-medium text-heading mb-2">{screen.textLabel}</p>
        <div className="relative">
          <Textarea
            data-testid="text-input"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, charLimit))}
            placeholder="Écris ta réponse ici..."
            className="min-h-[100px] rounded-xl bg-slate-50 border-slate-200 focus:bg-white resize-none"
            maxLength={charLimit}
          />
          <span className={`absolute bottom-2 right-3 text-xs ${text.length >= charLimit ? 'text-secondary font-semibold' : 'text-muted'}`}>
            {text.length}/{charLimit}
          </span>
        </div>
      </div>
      <Button data-testid="save-btn" onClick={handleSave} disabled={!text.trim() || saving} className="rounded-full bg-primary hover:bg-primary-hover text-white px-8">
        {saving ? "Enregistrement..." : saved ? "Mettre à jour" : "Valider"}
      </Button>
    </div>
  );
}

function VideoSelectScreen({ screen, responses, saved, onSave, saving }) {
  const videoScreens = SCREENS.filter((s) => s.type === "video" && responses[s.id]);
  const [selected, setSelected] = useState(saved || "");

  return (
    <div className="space-y-4">
      {videoScreens.length === 0 ? (
        <p className="text-muted text-sm">Tu n'as pas encore enregistré de vidéo. Reviens après en avoir fait une !</p>
      ) : (
        <div className="space-y-2">
          {videoScreens.map((vs) => (
            <button
              key={vs.id}
              data-testid={`select-video-${vs.id}`}
              onClick={() => setSelected(vs.id)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                selected === vs.id ? "border-primary bg-primary/5" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <Video className="w-5 h-5 text-primary" />
                <span className="font-medium text-heading">{vs.title}</span>
              </div>
            </button>
          ))}
        </div>
      )}
      {selected && (
        <Button
          data-testid="save-btn"
          onClick={() => onSave(screen.id, screen.bloc, screen.theme, "choice", selected)}
          disabled={saving}
          className="rounded-full bg-primary hover:bg-primary-hover text-white px-8"
        >
          {saving ? "Enregistrement..." : "Valider mon choix"}
        </Button>
      )}
    </div>
  );
}

function BuddyFeedbackScreen({ screen, buddyStudents, onSave, saving, userId }) {
  const [selectedBuddy, setSelectedBuddy] = useState("");
  const [sliders, setSliders] = useState({ comprehension: 3, valorisation: 3, oral: 3, curiosity: 3 });
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!selectedBuddy) return;
    try {
      await saveBuddyFeedback({
        buddy_student_id: selectedBuddy,
        video_screen_id: "buddy_video",
        slider_comprehension: sliders.comprehension,
        slider_valorisation: sliders.valorisation,
        slider_oral: sliders.oral,
        slider_curiosity: sliders.curiosity,
        text_feedback: text
      });
      onSave(screen.id, screen.bloc, screen.theme, "buddy", JSON.stringify({ buddy: selectedBuddy, sliders, text }));
      setSubmitted(true);
    } catch (e) {
      console.error(e);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-6">
        <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
        <p className="font-heading font-semibold text-heading">Feedback envoyé !</p>
        <p className="text-sm text-muted mt-1">Ton buddy le verra dans son espace.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-heading mb-2">Choisis ton buddy :</p>
        <div className="flex flex-wrap gap-2">
          {buddyStudents.map((s) => (
            <button
              key={s.id}
              data-testid={`buddy-${s.id}`}
              onClick={() => setSelectedBuddy(s.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedBuddy === s.id ? "bg-accent text-accent-foreground" : "bg-slate-100 text-body hover:bg-slate-200"
              }`}
            >
              {s.first_name} {s.last_name}
            </button>
          ))}
        </div>
      </div>
      {screen.feedbackSliders.map((fs) => (
        <ScreenSlider
          key={fs.key}
          label={fs.label}
          value={sliders[fs.key]}
          onChange={(v) => setSliders((prev) => ({ ...prev, [fs.key]: v }))}
          min={1}
          max={5}
        />
      ))}
      <div>
        <p className="text-sm font-medium text-heading mb-2">{screen.textLabel}</p>
        <div className="relative">
          <Textarea
            data-testid="buddy-text-feedback"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, screen.charLimit))}
            placeholder="1 point fort + 1 piste d'amélioration..."
            className="min-h-[80px] rounded-xl bg-slate-50 border-slate-200 resize-none"
            maxLength={screen.charLimit}
          />
          <span className={`absolute bottom-2 right-3 text-xs ${text.length >= screen.charLimit ? 'text-secondary font-semibold' : 'text-muted'}`}>
            {text.length}/{screen.charLimit}
          </span>
        </div>
      </div>
      <Button
        data-testid="save-buddy-feedback-btn"
        onClick={handleSubmit}
        disabled={!selectedBuddy || !text.trim() || saving}
        className="rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-8 font-semibold"
      >
        Envoyer le feedback
      </Button>
    </div>
  );
}

function SliderFeedback({ value }) {
  return (
    <div className="text-sm px-4 py-2.5 rounded-xl bg-primary/5 text-primary border border-primary/10" data-testid="slider-feedback">
      {getSliderFeedback(value)}
    </div>
  );
}
