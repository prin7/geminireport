import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { adminGetStudents, adminGetResponses, adminExportCSV, adminGetBuddyFeedbacks, generateStudentSummary, getStudentSummary, getAllSummaries } from "@/services/api";
import { BLOCS, THEMES, SCREENS } from "@/data/screens";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  LogOut, Download, Users, BarChart3, Search, Filter, ChevronDown,
  ChevronRight, Video, FileText, Sliders, MessageSquare, Eye, X,
  Sparkles, Loader2, Target, TrendingUp, AlertTriangle, CheckCircle2, Star
} from "lucide-react";

// Helper function - must be outside components
function getTypeIcon(type) {
  switch (type) {
    case "video": return <Video className="w-3.5 h-3.5" />;
    case "text": return <FileText className="w-3.5 h-3.5" />;
    case "slider": case "slider_text": case "choice_slider": return <Sliders className="w-3.5 h-3.5" />;
    case "buddy": return <MessageSquare className="w-3.5 h-3.5" />;
    default: return <FileText className="w-3.5 h-3.5" />;
  }
}

export default function AdminPage() {
  const { user, logout } = useAuth();
  const [students, setStudents] = useState([]);
  const [responses, setResponses] = useState([]);
  const [buddyFeedbacks, setBuddyFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBloc, setFilterBloc] = useState(null);
  const [filterTheme, setFilterTheme] = useState("");
  const [filterType, setFilterType] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailView, setDetailView] = useState(null); // student detail
  const [showFilters, setShowFilters] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [studRes, respRes, buddyRes] = await Promise.all([
        adminGetStudents(),
        adminGetResponses({}),
        adminGetBuddyFeedbacks()
      ]);
      setStudents(studRes.data);
      setResponses(respRes.data);
      setBuddyFeedbacks(buddyRes.data);
    } catch (e) {
      if (process.env.NODE_ENV === "development") console.error("Admin loadData error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const name = `${s.first_name} ${s.last_name}`.toLowerCase();
      return name.includes(searchQuery.toLowerCase());
    });
  }, [students, searchQuery]);

  const filteredResponses = useMemo(() => {
    let filtered = responses;
    if (selectedStudent) filtered = filtered.filter((r) => r.student_id === selectedStudent);
    if (filterBloc !== null) filtered = filtered.filter((r) => r.bloc === filterBloc);
    if (filterTheme) filtered = filtered.filter((r) => r.theme === filterTheme);
    if (filterType) filtered = filtered.filter((r) => r.response_type === filterType);
    return filtered;
  }, [responses, selectedStudent, filterBloc, filterTheme, filterType]);

  const handleExportCSV = async () => {
    try {
      const res = await adminExportCSV();
      const blob = new Blob([res.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cmde_responses_export.csv";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      if (process.env.NODE_ENV === "development") console.error("CSV export error:", e);
    }
  };

  const clearFilters = () => {
    setSelectedStudent(null);
    setFilterBloc(null);
    setFilterTheme("");
    setFilterType("");
  };

  // KPI cards
  const totalStudents = students.length;
  const avgProgress = totalStudents > 0
    ? Math.round(students.reduce((a, s) => a + (s.progress || 0), 0) / totalStudents)
    : 0;
  const totalResponses = responses.length;
  const totalVideos = responses.filter((r) => r.response_type === "video").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="animate-pulse text-muted">Chargement du tableau de bord...</div>
      </div>
    );
  }

  // Student detail view
  if (detailView) {
    return <StudentDetailView
      studentId={detailView}
      students={students}
      responses={responses}
      buddyFeedbacks={buddyFeedbacks}
      onBack={() => setDetailView(null)}
    />;
  }

  return (
    <div className="min-h-screen bg-page" data-testid="admin-dashboard">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-heading">Tableau de bord</h1>
              <p className="text-xs text-muted">Bonjour {user?.name || "Princia"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              data-testid="export-csv-btn"
              variant="outline"
              onClick={handleExportCSV}
              className="rounded-full border-slate-200 text-sm"
            >
              <Download className="w-4 h-4 mr-1" /> Export CSV
            </Button>
            <button onClick={logout} className="text-muted hover:text-heading transition-colors" data-testid="admin-logout-btn">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* KPI cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Étudiants", value: totalStudents, icon: Users, color: "#4F46E5" },
            { label: "Progression moy.", value: `${avgProgress}%`, icon: BarChart3, color: "#10B981" },
            { label: "Réponses", value: totalResponses, icon: FileText, color: "#FF6B6B" },
            { label: "Vidéos", value: totalVideos, icon: Video, color: "#FBBF24" }
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5" data-testid={`kpi-${kpi.label}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted font-medium">{kpi.label}</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${kpi.color}15` }}>
                  <kpi.icon className="w-4 h-4" style={{ color: kpi.color }} />
                </div>
              </div>
              <p className="text-3xl font-bold font-heading text-heading">{kpi.value}</p>
            </div>
          ))}
        </div>

        {/* Students table + Responses */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Students list */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-muted" />
                <Input
                  data-testid="search-students"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Chercher un étudiant..."
                  className="border-0 bg-transparent text-sm focus-visible:ring-0 h-8 p-0"
                />
              </div>
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              {filteredStudents.map((s) => (
                <div
                  key={s.id}
                  data-testid={`student-row-${s.id}`}
                  className={`p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors ${
                    selectedStudent === s.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
                  }`}
                  onClick={() => setSelectedStudent(selectedStudent === s.id ? null : s.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-heading text-sm">{s.first_name} {s.last_name}</p>
                      <p className="text-xs text-muted">{s.group || "—"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-primary">{s.progress}%</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDetailView(s.id); }}
                        className="text-muted hover:text-primary transition-colors"
                        data-testid={`view-detail-${s.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <Progress value={s.progress} className="h-1.5 bg-slate-100" />
                  {/* Axis mini scores */}
                  <div className="flex gap-3 mt-2">
                    {["strategy", "campaign", "pilotage", "oral"].map((ax) => (
                      <span key={ax} className="text-[10px] text-muted">
                        {ax === "strategy" ? "B1" : ax === "campaign" ? "B2" : ax === "pilotage" ? "B3" : "Oral"}:{" "}
                        <span className="font-semibold text-heading">{s.axis_scores?.[ax] || "—"}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {filteredStudents.length === 0 && (
                <p className="p-6 text-center text-muted text-sm">Aucun étudiant trouvé</p>
              )}
            </div>
          </div>

          {/* Responses panel */}
          <div className="lg:col-span-7 space-y-4">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-muted" />
                  <span className="text-sm font-medium text-heading">Filtres</span>
                  {(selectedStudent || filterBloc !== null || filterTheme || filterType) && (
                    <button onClick={clearFilters} className="text-xs text-secondary hover:underline flex items-center gap-1">
                      <X className="w-3 h-3" /> Effacer
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="text-muted hover:text-heading"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
                </button>
              </div>
              {showFilters && (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-muted mb-1 block">Bloc</label>
                    <select
                      data-testid="filter-bloc"
                      value={filterBloc ?? ""}
                      onChange={(e) => setFilterBloc(e.target.value === "" ? null : parseInt(e.target.value))}
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-slate-50"
                    >
                      <option value="">Tous</option>
                      {BLOCS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted mb-1 block">Thème</label>
                    <select
                      data-testid="filter-theme"
                      value={filterTheme}
                      onChange={(e) => setFilterTheme(e.target.value)}
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-slate-50"
                    >
                      <option value="">Tous</option>
                      {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted mb-1 block">Type</label>
                    <select
                      data-testid="filter-type"
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-slate-50"
                    >
                      <option value="">Tous</option>
                      <option value="text">Texte</option>
                      <option value="slider">Slider</option>
                      <option value="video">Vidéo</option>
                      <option value="choice">Choix</option>
                      <option value="choice_slider">Choix + Slider</option>
                      <option value="slider_text">Slider + Texte</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Responses list */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-medium text-heading">
                  Réponses ({filteredResponses.length})
                </span>
              </div>
              <div className="max-h-[500px] overflow-y-auto">
                {filteredResponses.length === 0 ? (
                  <p className="p-6 text-center text-muted text-sm">
                    {selectedStudent ? "Aucune réponse pour cet étudiant avec ces filtres" : "Sélectionnez un étudiant ou ajustez les filtres"}
                  </p>
                ) : (
                  filteredResponses.map((r, i) => {
                    const screenData = SCREENS.find((s) => s.id === r.screen_id);
                    return (
                      <div key={`resp-${r.student_id}-${r.screen_id}-${i}`} className="p-4 border-b border-slate-50 hover:bg-slate-50/50">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="text-xs font-semibold text-body">{r.student_name}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-muted">Bloc {r.bloc}</span>
                          <span className="text-xs text-muted">{r.theme}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary flex items-center gap-1">
                            {getTypeIcon(r.response_type)} {r.response_type}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-heading mb-1">{screenData?.title || r.screen_id}</p>
                        {r.response_type === "video" ? (
                          <div className="rounded-lg overflow-hidden bg-black mt-1.5">
                            <video
                              src={r.content.startsWith("http") ? r.content : `${process.env.REACT_APP_BACKEND_URL}${r.content}`}
                              controls
                              className="w-full max-h-[160px]"
                            />
                          </div>
                        ) : (
                          <p className="text-xs text-body bg-slate-50 p-2 rounded-lg line-clamp-2">{r.content}</p>
                        )}
                        <p className="text-[10px] text-muted mt-1">{new Date(r.timestamp).toLocaleString("fr-FR")}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// --- Student Detail View with AI Summary ---
function StudentDetailView({ studentId, students, responses, buddyFeedbacks, onBack }) {
  const student = students.find(s => s.id === studentId);
  const studentResponses = responses.filter(r => r.student_id === studentId);
  const studentBuddyFb = buddyFeedbacks.filter(fb => fb.buddy_student_id === studentId);
  const [summary, setSummary] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [summaryDate, setSummaryDate] = useState(null);

  useEffect(() => {
    getStudentSummary(studentId).then(res => {
      if (res.data?.summary) {
        setSummary(res.data.summary);
        setSummaryDate(res.data.generated_at);
      }
    }).catch(() => {});
  }, [studentId]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await generateStudentSummary(studentId);
      if (res.data?.summary) {
        setSummary(res.data.summary);
        setSummaryDate(res.data.generated_at);
      }
    } catch (e) {
      if (process.env.NODE_ENV === "development") console.error("Generate summary error:", e);
    } finally {
      setGenerating(false);
    }
  };

  const scoreColors = { 1: "#EF4444", 2: "#F97316", 3: "#EAB308", 4: "#22C55E", 5: "#10B981" };

  return (
    <div className="min-h-screen bg-page" data-testid="admin-student-detail">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-muted hover:text-heading" data-testid="back-btn">
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <div>
              <h2 className="font-heading font-bold text-heading">{student?.first_name} {student?.last_name}</h2>
              <p className="text-xs text-muted">{student?.group || "Pas de groupe"} - {student?.progress || 0}% complété</p>
            </div>
          </div>
          <Button onClick={handleGenerate} disabled={generating} data-testid="generate-summary-btn"
            className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-6 shadow-lg">
            {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {generating ? "Analyse en cours..." : summary ? "Régénérer le résumé IA" : "Générer le résumé IA"}
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Axis scores */}
        {student?.axis_scores && (
          <div className="grid grid-cols-4 gap-3">
            {[
              { key: "strategy", label: "Stratégie (B1)", color: "#4F46E5" },
              { key: "campaign", label: "Campagne (B2)", color: "#FF6B6B" },
              { key: "pilotage", label: "Pilotage (B3)", color: "#10B981" },
              { key: "oral", label: "Oral", color: "#FBBF24" }
            ].map(ax => (
              <div key={ax.key} className="bg-white rounded-2xl border border-slate-200 p-4 text-center">
                <p className="text-xs text-muted mb-1">{ax.label}</p>
                <p className="text-3xl font-bold font-heading" style={{ color: ax.color }}>
                  {student.axis_scores[ax.key] || "—"}
                </p>
                <p className="text-xs text-muted">/5</p>
              </div>
            ))}
          </div>
        )}

        {/* AI Summary Card */}
        {summary && (
          <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border border-indigo-200 p-6 space-y-5" data-testid="ai-summary-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-heading text-lg">Résumé IA - Profil étudiant</h3>
                  {summaryDate && <p className="text-xs text-muted">Généré le {new Date(summaryDate).toLocaleString("fr-FR")}</p>}
                </div>
              </div>
              {summary.score_pret && (
                <div className="text-center">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-heading font-bold text-2xl shadow-lg"
                    style={{ backgroundColor: scoreColors[summary.score_pret] || "#EAB308" }}>
                    {summary.score_pret}
                  </div>
                  <p className="text-[10px] text-muted mt-1 font-medium">Prêt /5</p>
                </div>
              )}
            </div>

            {/* Profil global */}
            {summary.profil_global && (
              <div className="bg-white/70 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-sm font-semibold text-heading mb-1 flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" /> Profil global
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{summary.profil_global}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {/* Points forts */}
              {summary.points_forts?.length > 0 && (
                <div className="bg-white/70 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-sm font-semibold text-heading mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Points forts
                  </p>
                  <ul className="space-y-1.5">
                    {summary.points_forts.map((p, i) => (
                      <li key={`fort-${i}`} className="text-sm text-slate-700 flex items-start gap-2">
                        <Star className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Axes fragiles */}
              {summary.axes_fragiles?.length > 0 && (
                <div className="bg-white/70 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-sm font-semibold text-heading mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" /> Axes fragiles
                  </p>
                  <ul className="space-y-1.5">
                    {summary.axes_fragiles.map((a, i) => (
                      <li key={`fragile-${i}`} className="text-sm text-slate-700 flex items-start gap-2">
                        <TrendingUp className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Conseil atelier */}
            {summary.conseil_atelier && (
              <div className="bg-gradient-to-r from-indigo-100 to-purple-100 rounded-xl p-4 border border-indigo-200">
                <p className="text-sm font-semibold text-heading mb-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> Conseil pour l'atelier
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{summary.conseil_atelier}</p>
              </div>
            )}

            {/* Note jury */}
            {summary.note_jury && (
              <div className="bg-white/50 rounded-xl p-3 border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" /> Note jury
                </p>
                <p className="text-sm text-slate-600 italic">{summary.note_jury}</p>
              </div>
            )}
          </div>
        )}

        {/* Buddy feedback received */}
        {studentBuddyFb.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="font-heading font-semibold text-heading mb-3">Feedbacks buddy reçus</h3>
            {studentBuddyFb.map((fb, i) => (
              <div key={i} className="border-t border-slate-100 pt-3 mt-3 first:border-0 first:pt-0 first:mt-0">
                <p className="text-xs text-muted mb-1">De : {fb.reviewer_name}</p>
                <div className="flex gap-4 text-xs text-body mb-1">
                  <span>Compréhension: {fb.slider_comprehension}/5</span>
                  <span>Valorisation: {fb.slider_valorisation}/5</span>
                  <span>Oral: {fb.slider_oral}/5</span>
                  <span>Curiosité: {fb.slider_curiosity}/5</span>
                </div>
                <p className="text-sm text-body">{fb.text_feedback}</p>
              </div>
            ))}
          </div>
        )}

        {/* All responses */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-heading font-semibold text-heading mb-4">Toutes les réponses ({studentResponses.length})</h3>
          <div className="space-y-3">
            {studentResponses.map((r, i) => {
              const screenData = SCREENS.find(s => s.id === r.screen_id);
              return (
                <div key={`detail-${r.screen_id}-${i}`} className="border border-slate-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-muted font-medium">Bloc {r.bloc}</span>
                    <span className="text-xs text-muted">{r.theme}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium flex items-center gap-1">
                      {getTypeIcon(r.response_type)} {r.response_type}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-heading mb-1">{screenData?.title || r.screen_id}</p>
                  {r.response_type === "video" ? (
                    <div className="rounded-lg overflow-hidden bg-black mt-2">
                      <video src={r.content.startsWith("http") ? r.content : `${process.env.REACT_APP_BACKEND_URL}${r.content}`}
                        controls className="w-full max-h-[200px]" />
                    </div>
                  ) : (
                    <p className="text-sm text-body bg-slate-50 p-3 rounded-lg">{r.content}</p>
                  )}
                  <p className="text-xs text-muted mt-2">{new Date(r.timestamp).toLocaleString("fr-FR")}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
