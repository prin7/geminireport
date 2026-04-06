import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { studentLogin, adminLogin, getStudentsList } from "@/services/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GraduationCap, ShieldCheck, ArrowRight, AlertCircle, Search, Check } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState(null);
  const [studentsList, setStudentsList] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "student") {
      getStudentsList().then(res => setStudentsList(res.data)).catch(() => {});
    }
  }, [mode]);

  const handleStudentLogin = async () => {
    if (!selectedStudent) { setError("Sélectionnez votre nom dans la liste."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await studentLogin(selectedStudent.first_name, selectedStudent.last_name, selectedStudent.group || "");
      login(res.data, res.data.token);
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await adminLogin(email, password);
      login(res.data, res.data.token);
    } catch (err) {
      setError(err.response?.data?.detail || "Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = studentsList.filter(s => {
    const full = `${s.first_name} ${s.last_name}`.toLowerCase();
    return full.includes(searchQuery.toLowerCase());
  });

  // Landing
  if (!mode) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-4" data-testid="login-page">
        <div className="w-full max-w-lg">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-heading text-3xl md:text-4xl font-extrabold text-heading tracking-tight">Grand Oral CMDE</h1>
            <p className="text-body mt-2">Module d'auto-évaluation</p>
          </div>
          <div className="space-y-4">
            <button data-testid="choose-student-btn" onClick={() => setMode("student")}
              className="w-full bg-white border-2 border-slate-200 rounded-2xl p-6 flex items-center gap-4 hover:border-primary hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-heading font-semibold text-heading text-lg">Je suis étudiant(e)</p>
                <p className="text-sm text-muted">Choisissez votre nom dans la liste</p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted ml-auto" />
            </button>
            <button data-testid="choose-admin-btn" onClick={() => setMode("admin")}
              className="w-full bg-white border-2 border-slate-200 rounded-2xl p-6 flex items-center gap-4 hover:border-secondary hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-secondary" />
              </div>
              <div className="text-left">
                <p className="font-heading font-semibold text-heading text-lg">Espace Formatrice</p>
                <p className="text-sm text-muted">Accès tableau de bord</p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted ml-auto" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Student login - dropdown with search
  if (mode === "student") {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-4" data-testid="student-login-page">
        <div className="w-full max-w-md">
          <button onClick={() => { setMode(null); setError(""); setSelectedStudent(null); setSearchQuery(""); }}
            className="text-muted hover:text-heading text-sm mb-6 flex items-center gap-1 transition-colors">
            <ArrowRight className="w-4 h-4 rotate-180" /> Retour
          </button>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="text-center mb-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-3">
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <h2 className="font-heading text-2xl font-bold text-heading">Choisissez votre nom</h2>
              <p className="text-sm text-muted mt-1">Sélectionnez-vous dans la liste pour commencer</p>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                data-testid="student-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher..."
                className="pl-9 rounded-xl bg-slate-50 border-slate-200 focus:bg-white"
              />
            </div>

            {/* Student list */}
            <div className="max-h-[320px] overflow-y-auto rounded-xl border border-slate-100 divide-y divide-slate-50">
              {filteredStudents.map(s => (
                <button
                  key={s.id}
                  data-testid={`student-select-${s.first_name}-${s.last_name}`}
                  onClick={() => setSelectedStudent(s)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between transition-all ${
                    selectedStudent?.id === s.id
                      ? "bg-primary/5 border-l-[3px] border-l-primary"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <p className={`text-sm font-medium ${selectedStudent?.id === s.id ? "text-primary" : "text-heading"}`}>
                      {s.last_name.toUpperCase()} {s.first_name}
                    </p>
                    {s.group && <p className="text-xs text-muted">{s.group}</p>}
                  </div>
                  {selectedStudent?.id === s.id && (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                </button>
              ))}
              {filteredStudents.length === 0 && (
                <p className="p-4 text-center text-sm text-muted">Aucun résultat</p>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-xl mt-3">
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}
            <Button data-testid="student-login-btn" onClick={handleStudentLogin} disabled={!selectedStudent || loading}
              className="w-full rounded-full bg-primary hover:bg-primary-hover text-white py-6 text-base font-semibold mt-4">
              {loading ? "Connexion..." : selectedStudent ? `C'est parti, ${selectedStudent.first_name} !` : "Sélectionnez votre nom"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Admin login
  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-4" data-testid="admin-login-page">
      <div className="w-full max-w-md">
        <button onClick={() => { setMode(null); setError(""); }} className="text-muted hover:text-heading text-sm mb-6 flex items-center gap-1 transition-colors">
          <ArrowRight className="w-4 h-4 rotate-180" /> Retour
        </button>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-secondary/10 mb-3">
              <ShieldCheck className="w-6 h-6 text-secondary" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-heading">Espace Formatrice</h2>
            <p className="text-sm text-muted mt-1">Connexion administrateur</p>
          </div>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-body mb-1.5">Email</label>
              <Input data-testid="admin-email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="princia@cmde.fr" className="rounded-xl bg-slate-50 border-slate-200 focus:bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-body mb-1.5">Mot de passe</label>
              <Input data-testid="admin-password" type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Mot de passe" className="rounded-xl bg-slate-50 border-slate-200 focus:bg-white" />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}
            <Button data-testid="admin-login-btn" type="submit" disabled={loading}
              className="w-full rounded-full bg-secondary hover:bg-secondary-hover text-white py-6 text-base font-semibold">
              {loading ? "Connexion..." : "Accéder au tableau de bord"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
