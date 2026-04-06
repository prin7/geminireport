import React, { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { SCREENS, BLOCS, MILESTONES, getPrinciaMessage } from "@/data/screens";
import { saveResponse, saveBulkResponses, getMyResponses, agreeRules, uploadVideo, getStudentsForBuddy, saveBuddyFeedback, getBuddyFeedback, aiEvaluate, getMyEvaluations } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import ScreenSlider from "@/components/student/ScreenSlider";
import VideoRecorder from "@/components/student/VideoRecorder";
import RadarSynthesis from "@/components/student/RadarSynthesis";
import { NoriWaving, NoriSmall, NoriMascot } from "@/components/NoriMascot";
import { LogOut, ChevronRight, ChevronLeft, Clock, CheckCircle2, AlertTriangle, Video, Target, MessageCircle, Sparkles, Loader2, Compass, CircleCheckBig } from "lucide-react";

export default function StudentPage() {
  const { user, logout } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState({});
  const [pendingChanges, setPendingChanges] = useState({});
  const [saving, setSaving] = useState(false);
  const [buddyStudents, setBuddyStudents] = useState([]);
  const [buddyFeedbacks, setBuddyFeedbacks] = useState([]);
  const [aiEvals, setAiEvals] = useState({});
  const [loaded, setLoaded] = useState(false);

  const screen = SCREENS[currentStep];
  const totalScreens = SCREENS.length;
  const answeredScreens = new Set(Object.keys(responses)).size;
  const actionableScreens = SCREENS.filter(s => s.responseType).length;
  const progressPercent = Math.min(Math.round((answeredScreens / actionableScreens) * 100), 100);

  useEffect(() => {
    Promise.all([
      getMyResponses().then(res => {
        const map = {};
        res.data.forEach(r => { map[r.screen_id] = r.content; });
        setResponses(map);
      }),
      getStudentsForBuddy().then(res => setBuddyStudents(res.data)).catch(() => {}),
      user?.id ? getBuddyFeedback(user.id).then(res => setBuddyFeedbacks(res.data)).catch(() => {}) : Promise.resolve(),
      getMyEvaluations().then(res => {
        const map = {};
        res.data.forEach(e => { map[e.screen_id] = e; });
        setAiEvals(map);
      }).catch(() => {})
    ]).finally(() => setLoaded(true));
  }, [user?.id]);

  const savePending = useCallback(async () => {
    const entries = Object.entries(pendingChanges);
    if (entries.length === 0) return;
    setSaving(true);
    try {
      const bulkData = entries.map(([screenId, data]) => ({
        screen_id: screenId,
        bloc: data.bloc,
        theme: data.theme,
        response_type: data.responseType,
        content: data.content
      }));
      await saveBulkResponses(bulkData);
      const newResponses = { ...responses };
      entries.forEach(([screenId, data]) => { newResponses[screenId] = data.content; });
      setResponses(newResponses);
      setPendingChanges({});

      // AI evaluate text responses
      for (const [screenId, data] of entries) {
        const screenDef = SCREENS.find(s => s.id === screenId);
        if (screenDef?.aiEvaluate && data.content && data.responseType === "text") {
          try {
            const evalRes = await aiEvaluate({
              screen_id: screenId,
              bloc: data.bloc,
              theme: data.theme,
              response_type: data.responseType,
              content: data.content
            });
            if (evalRes.data?.tag) {
              setAiEvals(prev => ({ ...prev, [screenId]: evalRes.data }));
            }
          } catch (e) {
            if (process.env.NODE_ENV === "development") console.error("AI eval optional:", e);
          }
        }
      }
    } catch (e) {
      if (process.env.NODE_ENV === "development") console.error("Bulk save error:", e);
    } finally {
      setSaving(false);
    }
  }, [pendingChanges, responses]);

  const setPending = useCallback((screenId, bloc, theme, responseType, content) => {
    if (!content || !content.trim()) return;
    setPendingChanges(prev => ({
      ...prev,
      [screenId]: { bloc, theme, responseType, content }
    }));
    setResponses(prev => ({ ...prev, [screenId]: content }));
  }, []);

  const directSave = useCallback(async (screenId, bloc, theme, responseType, content) => {
    setSaving(true);
    try {
      await saveResponse({ screen_id: screenId, bloc, theme, response_type: responseType, content });
      setResponses(prev => ({ ...prev, [screenId]: content }));
      // AI evaluate if applicable
      const screenDef = SCREENS.find(s => s.id === screenId);
      if (screenDef?.aiEvaluate && content && responseType === "text") {
        try {
          const evalRes = await aiEvaluate({
            screen_id: screenId, bloc, theme, response_type: responseType, content
          });
          if (evalRes.data?.tag) {
            setAiEvals(prev => ({ ...prev, [screenId]: evalRes.data }));
          }
        } catch (e) {
          if (process.env.NODE_ENV === "development") console.error("AI eval optional:", e);
        }
      }
    } catch (e) {
      if (process.env.NODE_ENV === "development") console.error("Save error:", e);
    } finally {
      setSaving(false);
    }
  }, []);

  const goNext = async () => {
    await savePending();
    if (currentStep < totalScreens - 1) setCurrentStep(currentStep + 1);
  };

  const goPrev = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const getMilestoneStatus = (milestone) => milestone.checkScreens.some(sid => responses[sid]);
  const currentBloc = BLOCS.find(b => b.id === screen?.bloc);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const isWelcome = screen?.isWelcome;
  const isFirstScreen = currentStep === 0;

  // ======= WELCOME SCREEN =======
  if (isWelcome) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 flex flex-col" data-testid="student-dashboard">
        {/* Minimal header */}
        <header className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 opacity-60">
            <NoriSmall size={28} />
            <span className="font-heading text-sm font-semibold text-slate-500">Grand Oral CMDE</span>
          </div>
          <button onClick={logout} className="text-slate-400 hover:text-slate-600 transition-colors" data-testid="logout-btn">
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 pb-12">
          <div className="w-full max-w-2xl">
            {/* Nori mascot + bubble */}
            <div className="flex items-end gap-4 mb-8 justify-center">
              <NoriWaving size={100} className="shrink-0 animate-fade-in-up" />
              <div className="bg-white rounded-2xl rounded-bl-md shadow-sm border border-slate-100 px-5 py-3.5 max-w-[280px] animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
                <p className="text-sm text-slate-700 leading-relaxed">{screen.noriMessage}</p>
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-8 animate-fade-in-up" style={{ animationDelay: "0.25s" }}>
              <h1 className="font-heading text-3xl md:text-4xl font-extrabold text-heading tracking-tight leading-tight">
                {screen.title}
              </h1>
              <div className="mt-4 space-y-2 max-w-lg mx-auto">
                {screen.content.map((text, i) => (
                  <p key={`welcome-${i}`} className="text-base text-slate-600 leading-relaxed">{text}</p>
                ))}
              </div>
            </div>

            {/* Reassurance */}
            <p className="text-center text-sm text-slate-500 mb-8 max-w-md mx-auto animate-fade-in-up" style={{ animationDelay: "0.35s" }}>
              {screen.reassurance}
            </p>

            {/* CTA */}
            <div className="text-center animate-fade-in-up" style={{ animationDelay: "0.45s" }}>
              <Button data-testid="next-btn" onClick={goNext}
                className="rounded-full px-10 py-7 text-base font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 transition-all">
                {screen.ctaText || "Commencer"} <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            {/* Soft progress */}
            <div className="mt-10 flex justify-center animate-fade-in-up" style={{ animationDelay: "0.55s" }}>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <div className="w-20 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-400 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                </div>
                <span>{progressPercent}% complété</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ======= REGULAR SCREENS =======
  return (
    <div className="min-h-screen bg-page flex flex-col" data-testid="student-dashboard">
      {/* Top bar - softer */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <NoriSmall size={30} />
            <div>
              <p className="font-heading font-semibold text-sm text-heading">Grand Oral CMDE</p>
              <p className="text-xs text-slate-400">{user?.first_name} {user?.last_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full bg-indigo-400 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
              </div>
              <span className="font-medium text-indigo-500" data-testid="progress-percent">{progressPercent}%</span>
            </div>
            <button onClick={logout} className="text-slate-400 hover:text-slate-600 transition-colors" data-testid="logout-btn">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Milestones - softer */}
      <div className="bg-white/60 border-b border-slate-50">
        <div className="max-w-4xl mx-auto px-4 py-2 flex gap-2.5 overflow-x-auto">
          {MILESTONES.map(m => {
            const done = getMilestoneStatus(m);
            return (
              <div key={m.id} data-testid={`milestone-${m.id}`}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full shrink-0 transition-colors ${done ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-400"}`}>
                {done ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                <span className="font-medium">{m.label}</span>
                <span className="opacity-50">({m.deadline})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        {/* Bloc indicator - only show after bloc 0 */}
        {screen.bloc > 0 && (
          <div className="mb-6 flex items-center justify-between">
            <span className="inline-flex items-center text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ backgroundColor: `${currentBloc?.color}12`, color: currentBloc?.color }}>
              {currentBloc?.label}
            </span>
          </div>
        )}

        {/* Princia transition card */}
        {screen.isPrinciaTransition ? (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 p-6 md:p-8 mb-6" data-testid="princia-transition">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-primary" />
              </div>
              <h2 className="font-heading text-xl md:text-2xl font-bold text-heading">{screen.title}</h2>
            </div>
            {screen.content.map((text, i) => (
              <p key={`transition-${i}`} className="text-body leading-relaxed mb-2">{text}</p>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 mb-6">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-heading mb-4" data-testid="screen-title">
              {screen.title}
            </h2>
            {screen.content.map((text, i) => (
              <p key={`content-${i}`} className="text-body leading-relaxed mb-2">{text}</p>
            ))}
            {screen.milestoneHint && (
              <div className="flex items-center gap-2 text-sm bg-amber-50 text-amber-800 px-4 py-2.5 rounded-xl mt-4 border border-amber-200">
                <Clock className="w-4 h-4 shrink-0" />
                <span className="font-medium">{screen.milestoneHint}</span>
              </div>
            )}
            {screen.antiChatgptReminder && (
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-3 bg-slate-50 px-3 py-2 rounded-lg">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                {screen.reminderText || "Vos mots à vous, pas ceux d'un chatbot."}
              </div>
            )}
            <div className="mt-6">
              <ScreenContent
                screen={screen}
                responses={responses}
                onSave={directSave}
                onPending={setPending}
                saving={saving}
                buddyStudents={buddyStudents}
                buddyFeedbacks={buddyFeedbacks}
                userId={user?.id}
                aiEvals={aiEvals}
              />
            </div>
          </div>
        )}

        {/* AI Evaluation display */}
        {aiEvals[screen.id] && (
          <AiEvalCard eval={aiEvals[screen.id]} />
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between">
          {currentStep > 1 ? (
            <Button data-testid="prev-btn" variant="ghost" onClick={goPrev}
              className="rounded-full px-5 text-slate-400 hover:text-slate-600 hover:bg-slate-100">
              <ChevronLeft className="w-4 h-4 mr-1" /> Retour
            </Button>
          ) : <div />}
          {currentStep < totalScreens - 1 ? (
            <Button data-testid="next-btn" onClick={goNext} disabled={saving}
              className="rounded-full px-8 py-5 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white shadow-md shadow-indigo-100 hover:shadow-lg">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Continuer <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <div className="text-sm text-emerald-600 font-semibold flex items-center gap-2 bg-emerald-50 px-5 py-3 rounded-full" data-testid="completed-msg">
              <CheckCircle2 className="w-5 h-5" /> Parcours terminé !
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function AiEvalCard({ eval: ev }) {
  if (!ev?.tag) return null;
  const tagStyles = {
    sur_la_bonne_piste: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", label: "Sur la bonne piste" },
    partiel: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", label: "Partiel" },
    a_retravailler: { bg: "bg-red-50", border: "border-red-200", text: "text-red-700", label: "À retravailler" }
  };
  const style = tagStyles[ev.tag] || tagStyles.partiel;
  return (
    <div className={`${style.bg} ${style.border} border rounded-xl p-4 mb-6 flex items-start gap-3`} data-testid="ai-eval-card">
      <Sparkles className={`w-5 h-5 ${style.text} shrink-0 mt-0.5`} />
      <div>
        <span className={`text-xs font-bold ${style.text} uppercase tracking-wide`}>{style.label}</span>
        <p className="text-sm text-slate-700 mt-1">{ev.comment}</p>
      </div>
    </div>
  );
}

function ScreenContent({ screen, responses, onSave, onPending, saving, buddyStudents, buddyFeedbacks, userId, aiEvals }) {
  const saved = responses[screen.id] || "";
  const props = { screen, saved, onSave, onPending, saving, responses, buddyStudents, buddyFeedbacks, userId, aiEvals };

  switch (screen.type) {
    case "info": case "welcome": return null;
    case "checkbox": return <CheckboxScreen {...props} />;
    case "choice_slider": return <ChoiceSliderScreen {...props} />;
    case "slider": return <SingleSliderScreen {...props} />;
    case "multi_slider": return <MultiSliderScreen {...props} />;
    case "text": return <TextScreen {...props} />;
    case "video": return <VideoScreen {...props} />;
    case "slider_text": return <SliderTextScreen {...props} />;
    case "multi_text": return <MultiTextScreen {...props} />;
    case "multi_choice_quiz": return <MultiChoiceQuizScreen {...props} />;
    case "kpi_exercise": return <KpiExerciseScreen {...props} />;
    case "video_select": return <VideoSelectScreen {...props} />;
    case "buddy_feedback": return <BuddyFeedbackScreen {...props} />;
    case "radar_choice": return <RadarSynthesis screen={screen} responses={responses} saved={saved} onSave={onSave} saving={saving} buddyFeedbacks={buddyFeedbacks} />;
    default: return null;
  }
}

function PrinciaMessage({ screen, sliderValue }) {
  const msg = getPrinciaMessage(screen, sliderValue);
  if (!msg) return null;
  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl p-4 flex items-start gap-3" data-testid="princia-message">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
        <MessageCircle className="w-4 h-4 text-primary" />
      </div>
      <div>
        <p className="text-xs font-bold text-primary uppercase tracking-wide mb-1">Message de Princia</p>
        <p className="text-sm text-slate-700 leading-relaxed">{msg}</p>
      </div>
    </div>
  );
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
    <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
      <Checkbox data-testid="anti-chatgpt-checkbox" checked={checked} onCheckedChange={handleCheck}
        className="mt-0.5 h-5 w-5 border-red-400 data-[state=checked]:bg-red-500" />
      <label className="text-sm font-medium text-slate-800 cursor-pointer leading-relaxed">{screen.checkboxLabel}</label>
    </div>
  );
}

function ChoiceSliderScreen({ screen, saved, onPending, saving }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [choice, setChoice] = useState(parsed.choice || "");
  const [slider, setSlider] = useState(parsed.slider || 3);
  const [touched, setTouched] = useState(!!saved);

  useEffect(() => {
    if (choice) {
      onPending(screen.id, screen.bloc, screen.theme, "choice_slider", JSON.stringify({ choice, slider }));
    }
  }, [choice, slider, onPending, screen.id, screen.bloc, screen.theme]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-heading mb-3">{screen.choiceQuestion}</p>
        <div className="flex flex-wrap gap-2">
          {screen.choices.map(c => (
            <button key={c} data-testid={`choice-${c}`} onClick={() => { setChoice(c); setTouched(true); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${choice === c ? "bg-primary text-white shadow-md" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <ScreenSlider label={screen.sliderLabel} value={slider} onChange={v => { setSlider(v); setTouched(true); }} min={screen.sliderMin} max={screen.sliderMax} />
      {touched && <PrinciaMessage screen={screen} sliderValue={slider} />}
      {saved && <SavedIndicator />}
    </div>
  );
}

function SingleSliderScreen({ screen, saved, onPending }) {
  const [slider, setSlider] = useState(saved ? parseInt(saved) || 3 : 3);
  const [touched, setTouched] = useState(!!saved);

  useEffect(() => {
    if (touched) onPending(screen.id, screen.bloc, screen.theme, "slider", String(slider));
  }, [slider, touched]);

  return (
    <div className="space-y-6">
      <ScreenSlider label={screen.sliderLabel} value={slider} onChange={v => { setSlider(v); setTouched(true); }} min={screen.sliderMin} max={screen.sliderMax} />
      {touched && <PrinciaMessage screen={screen} sliderValue={slider} />}
      {saved && <SavedIndicator />}
    </div>
  );
}

function MultiSliderScreen({ screen, saved, onPending }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [values, setValues] = useState(screen.sliders.reduce((acc, s) => ({ ...acc, [s.key]: parsed[s.key] || 3 }), {}));
  const [touched, setTouched] = useState(!!saved);

  useEffect(() => {
    if (touched) onPending(screen.id, screen.bloc, screen.theme, "slider", JSON.stringify(values));
  }, [values, touched, onPending, screen.id, screen.bloc, screen.theme]);

  const avgVal = Math.round(Object.values(values).reduce((a, b) => a + b, 0) / Object.values(values).length);

  return (
    <div className="space-y-6">
      {screen.sliders.map(s => (
        <ScreenSlider key={s.key} label={s.label} value={values[s.key]}
          onChange={v => { setValues(prev => ({ ...prev, [s.key]: v })); setTouched(true); }} min={s.min} max={s.max} />
      ))}
      {touched && <PrinciaMessage screen={screen} sliderValue={avgVal} />}
      {saved && <SavedIndicator />}
    </div>
  );
}

function MultiChoiceQuizScreen({ screen, saved, onPending }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [answers, setAnswers] = useState(
    screen.questions.reduce((acc, q) => ({ ...acc, [q.key]: parsed[q.key] || "" }), {})
  );

  useEffect(() => {
    const hasAnswers = Object.values(answers).some(v => v);
    if (hasAnswers) onPending(screen.id, screen.bloc, screen.theme, "choice", JSON.stringify(answers));
  }, [answers]);

  return (
    <div className="space-y-8" data-testid="multi-choice-quiz">
      {screen.questions.map((q, qi) => (
        <div key={q.key}>
          <p className="text-sm font-semibold text-heading mb-3">{q.label}</p>
          <div className="space-y-2">
            {q.choices.map((c, ci) => (
              <button
                key={`${q.key}-${ci}`}
                data-testid={`quiz-${q.key}-${ci}`}
                onClick={() => setAnswers(prev => ({ ...prev, [q.key]: c }))}
                className={`w-full text-left px-5 py-3.5 rounded-xl border-2 transition-all text-sm leading-relaxed ${
                  answers[q.key] === c
                    ? "border-indigo-400 bg-indigo-50 text-indigo-700 font-medium shadow-sm"
                    : "border-slate-150 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold mr-3 ${
                  answers[q.key] === c ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-400"
                }`}>
                  {String.fromCharCode(65 + ci)}
                </span>
                {c}
              </button>
            ))}
          </div>
        </div>
      ))}
      {saved && <SavedIndicator />}
    </div>
  );
}

function TextScreen({ screen, saved, onPending }) {
  const [text, setText] = useState(saved || "");
  const charLimit = screen.charLimit || 300;

  useEffect(() => {
    if (text.trim()) onPending(screen.id, screen.bloc, screen.theme, "text", text);
  }, [text, onPending, screen.id, screen.bloc, screen.theme]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Textarea data-testid="text-input" value={text} onChange={e => setText(e.target.value.slice(0, charLimit))}
          placeholder="Écrivez votre réponse ici..." className="min-h-[120px] rounded-xl bg-slate-50 border-slate-200 focus:bg-white resize-none" maxLength={charLimit} />
        <span className={`absolute bottom-2 right-3 text-xs ${text.length >= charLimit ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
          {text.length}/{charLimit}
        </span>
      </div>
      {saved && <SavedIndicator />}
    </div>
  );
}

function MultiTextScreen({ screen, saved, onPending }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [values, setValues] = useState(screen.questions.reduce((acc, q) => ({ ...acc, [q.key]: parsed[q.key] || "" }), {}));

  useEffect(() => {
    const hasContent = Object.values(values).some(v => v.trim());
    if (hasContent) onPending(screen.id, screen.bloc, screen.theme, "text", JSON.stringify(values));
  }, [values, onPending, screen.id, screen.bloc, screen.theme]);

  return (
    <div className="space-y-5">
      {screen.questions.map(q => (
        <div key={q.key}>
          <p className="text-sm font-medium text-heading mb-2">{q.label}</p>
          <div className="relative">
            <Textarea data-testid={`text-${q.key}`} value={values[q.key]}
              onChange={e => setValues(prev => ({ ...prev, [q.key]: e.target.value.slice(0, q.charLimit) }))}
              placeholder="Votre réponse..." className="min-h-[80px] rounded-xl bg-slate-50 border-slate-200 resize-none" maxLength={q.charLimit} />
            <span className={`absolute bottom-2 right-3 text-xs ${(values[q.key]?.length || 0) >= q.charLimit ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
              {values[q.key]?.length || 0}/{q.charLimit}
            </span>
          </div>
        </div>
      ))}
      {saved && <SavedIndicator />}
    </div>
  );
}

function KpiExerciseScreen({ screen, saved, onPending }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [values, setValues] = useState(screen.questions.reduce((acc, q) => ({ ...acc, [q.key]: parsed[q.key] || "" }), {}));

  useEffect(() => {
    const hasContent = Object.values(values).some(v => v.trim());
    if (hasContent) onPending(screen.id, screen.bloc, screen.theme, "text", JSON.stringify(values));
  }, [values, onPending, screen.id, screen.bloc, screen.theme]);

  return (
    <div className="space-y-5">
      {/* Data table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50">
              {screen.tableData.headers.map((h, i) => (
                <th key={`header-${i}`} className="px-4 py-3 text-left font-semibold text-heading border-b border-slate-200">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {screen.tableData.rows.map((row, ri) => (
              <tr key={`row-${ri}`} className="border-b border-slate-100 last:border-0">
                {row.map((cell, ci) => (
                  <td key={`cell-${ri}-${ci}`} className={`px-4 py-2.5 ${ci === 0 ? "font-medium text-heading" : "text-slate-600"}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Questions */}
      {screen.questions.map(q => (
        <div key={q.key}>
          <p className="text-sm font-medium text-heading mb-2">{q.label}</p>
          <div className="relative">
            <Textarea data-testid={`text-${q.key}`} value={values[q.key]}
              onChange={e => setValues(prev => ({ ...prev, [q.key]: e.target.value.slice(0, q.charLimit) }))}
              placeholder="Votre réponse..." className="min-h-[70px] rounded-xl bg-slate-50 border-slate-200 resize-none" maxLength={q.charLimit} />
            <span className={`absolute bottom-2 right-3 text-xs ${(values[q.key]?.length || 0) >= q.charLimit ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
              {values[q.key]?.length || 0}/{q.charLimit}
            </span>
          </div>
        </div>
      ))}
      {saved && <SavedIndicator />}
    </div>
  );
}

function VideoScreen({ screen, saved, onSave, onPending, saving }) {
  return (
    <VideoRecorder
      screenId={screen.id} bloc={screen.bloc} theme={screen.theme}
      saved={saved} onSave={onSave} onPending={onPending} saving={saving}
      videoDuration={screen.videoDuration || 120}
      allowText={screen.allowText} textCharLimit={screen.textCharLimit || 800}
    />
  );
}

function SliderTextScreen({ screen, saved, onPending }) {
  const parsed = saved ? (() => { try { return JSON.parse(saved); } catch { return {}; } })() : {};
  const [slider, setSlider] = useState(parsed.slider || 3);
  const [text, setText] = useState(parsed.text || "");
  const [touched, setTouched] = useState(!!saved);
  const charLimit = screen.charLimit || 280;

  useEffect(() => {
    if (touched || text.trim()) {
      onPending(screen.id, screen.bloc, screen.theme, "slider_text", JSON.stringify({ slider, text }));
    }
  }, [slider, text, touched, onPending, screen.id, screen.bloc, screen.theme]);

  return (
    <div className="space-y-6">
      <ScreenSlider label={screen.sliderLabel} value={slider} onChange={v => { setSlider(v); setTouched(true); }} min={screen.sliderMin} max={screen.sliderMax} />
      {touched && <PrinciaMessage screen={screen} sliderValue={slider} />}
      <div>
        <p className="text-sm font-medium text-heading mb-2">{screen.textLabel}</p>
        <div className="relative">
          <Textarea data-testid="text-input" value={text} onChange={e => setText(e.target.value.slice(0, charLimit))}
            placeholder="Écrivez votre réponse ici..." className="min-h-[100px] rounded-xl bg-slate-50 border-slate-200 resize-none" maxLength={charLimit} />
          <span className={`absolute bottom-2 right-3 text-xs ${text.length >= charLimit ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
            {text.length}/{charLimit}
          </span>
        </div>
      </div>
      {saved && <SavedIndicator />}
    </div>
  );
}

function VideoSelectScreen({ screen, responses, saved, onSave, saving }) {
  const videoScreens = SCREENS.filter(s => s.type === "video" && responses[s.id]);
  const [selected, setSelected] = useState(saved || "");
  return (
    <div className="space-y-4">
      {videoScreens.length === 0 ? (
        <p className="text-muted text-sm">Vous n'avez pas encore enregistré de vidéo. Revenez après en avoir fait une !</p>
      ) : (
        <div className="space-y-2">
          {videoScreens.map(vs => (
            <button key={vs.id} data-testid={`select-video-${vs.id}`} onClick={() => setSelected(vs.id)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selected === vs.id ? "border-primary bg-primary/5" : "border-slate-200 hover:border-slate-300"}`}>
              <div className="flex items-center gap-3">
                <Video className="w-5 h-5 text-primary" />
                <span className="font-medium text-heading">{vs.title}</span>
              </div>
            </button>
          ))}
        </div>
      )}
      {selected && (
        <Button data-testid="save-btn" onClick={() => onSave(screen.id, screen.bloc, screen.theme, "choice", selected)}
          disabled={saving} className="rounded-full bg-primary hover:bg-primary-hover text-white px-8">
          Valider mon choix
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
        buddy_student_id: selectedBuddy, video_screen_id: "buddy_video",
        slider_comprehension: sliders.comprehension, slider_valorisation: sliders.valorisation,
        slider_oral: sliders.oral, slider_curiosity: sliders.curiosity, text_feedback: text
      });
      onSave(screen.id, screen.bloc, screen.theme, "buddy", JSON.stringify({ buddy: selectedBuddy, sliders, text }));
      setSubmitted(true);
    } catch (e) {
      if (process.env.NODE_ENV === "development") console.error("Buddy feedback error:", e);
    }
  };

  if (submitted) return (
    <div className="text-center py-6">
      <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
      <p className="font-heading font-semibold text-heading">Feedback envoyé !</p>
      <p className="text-sm text-muted mt-1">Votre buddy le verra dans son espace.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-heading mb-2">Choisissez votre buddy :</p>
        <div className="flex flex-wrap gap-2">
          {buddyStudents.map(s => (
            <button key={s.id} data-testid={`buddy-${s.id}`} onClick={() => setSelectedBuddy(s.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${selectedBuddy === s.id ? "bg-amber-400 text-slate-900" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
              {s.first_name} {s.last_name}
            </button>
          ))}
        </div>
      </div>
      {screen.feedbackSliders.map(fs => (
        <ScreenSlider key={fs.key} label={fs.label} value={sliders[fs.key]}
          onChange={v => setSliders(prev => ({ ...prev, [fs.key]: v }))} min={1} max={5} />
      ))}
      <div>
        <p className="text-sm font-medium text-heading mb-2">{screen.textLabel}</p>
        <div className="relative">
          <Textarea data-testid="buddy-text-feedback" value={text}
            onChange={e => setText(e.target.value.slice(0, screen.charLimit))}
            placeholder="1 point fort + 1 piste d'amélioration..."
            className="min-h-[80px] rounded-xl bg-slate-50 border-slate-200 resize-none" maxLength={screen.charLimit} />
          <span className={`absolute bottom-2 right-3 text-xs ${text.length >= screen.charLimit ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
            {text.length}/{screen.charLimit}
          </span>
        </div>
      </div>
      <Button data-testid="save-buddy-feedback-btn" onClick={handleSubmit}
        disabled={!selectedBuddy || !text.trim() || saving}
        className="rounded-full bg-amber-400 hover:bg-amber-500 text-slate-900 px-8 font-semibold">
        Envoyer le feedback
      </Button>
    </div>
  );
}

function SavedIndicator() {
  return (
    <div className="flex items-center gap-1.5 text-xs text-emerald-600" data-testid="saved-indicator">
      <CheckCircle2 className="w-3.5 h-3.5" /> Réponse enregistrée
    </div>
  );
}
