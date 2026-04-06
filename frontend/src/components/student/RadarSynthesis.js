import React, { useState, useMemo } from "react";
import { SCREENS } from "@/data/screens";
import { Button } from "@/components/ui/button";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";

export default function RadarSynthesis({ screen, responses, saved, onSave, saving, buddyFeedbacks }) {
  const [selected, setSelected] = useState(saved || "");

  const radarData = useMemo(() => {
    const getAvgSlider = (screenIds) => {
      let values = [];
      screenIds.forEach((sid) => {
        const val = responses[sid];
        if (!val) return;
        try {
          const parsed = JSON.parse(val);
          if (parsed.slider) values.push(Number(parsed.slider));
          else if (typeof parsed === "object" && !Array.isArray(parsed)) {
            Object.values(parsed).forEach((v) => { if (typeof v === "number") values.push(v); });
          }
        } catch {
          const n = parseInt(val);
          if (!isNaN(n)) values.push(n);
        }
      });
      return values.length > 0 ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : 0;
    };

    const strategy = getAvgSlider(["B1_RS_PERCEPTION", "PERSONA_PERCEPTION", "PARCOURS_PERCEPTION"]);
    const campaign = getAvgSlider(["CAMP360_PERCEPTION", "UXUI_PERCEPTION"]);
    const pilotage = getAvgSlider(["KPIS_PERCEPTION", "OUTILS_COLLAB", "RSE_COMM_RESP"]);

    let oral = 0;
    if (buddyFeedbacks && buddyFeedbacks.length > 0) {
      const oralVals = buddyFeedbacks.map((fb) => fb.slider_oral || 0);
      oral = Math.round((oralVals.reduce((a, b) => a + b, 0) / oralVals.length) * 10) / 10;
    }

    return [
      { axis: "Stratégie (B1)", value: strategy, fullMark: 5 },
      { axis: "Campagne (B2)", value: campaign, fullMark: 5 },
      { axis: "Pilotage (B3)", value: pilotage, fullMark: 5 },
      { axis: "Oral", value: oral, fullMark: 5 }
    ];
  }, [responses, buddyFeedbacks]);

  const handleSave = () => {
    onSave(screen.id, screen.bloc, screen.theme, "choice", selected);
  };

  return (
    <div className="space-y-6" data-testid="radar-synthesis">
      <div className="bg-slate-50 rounded-xl p-4">
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={radarData} cx="50%" cy="50%">
            <PolarGrid stroke="#E2E8F0" />
            <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: "#334155" }} />
            <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fontSize: 10, fill: "#94A3B8" }} />
            <Radar
              dataKey="value"
              stroke="#4F46E5"
              fill="#4F46E5"
              fillOpacity={0.25}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-2 gap-3">
        {radarData.map((d) => (
          <div key={d.axis} className="bg-white border border-slate-200 rounded-xl p-3 text-center">
            <p className="text-xs text-muted">{d.axis}</p>
            <p className="text-2xl font-bold text-heading font-heading">{d.value || "—"}<span className="text-sm text-muted">/5</span></p>
          </div>
        ))}
      </div>

      {/* Choice */}
      <div>
        <p className="text-sm font-medium text-heading mb-3">
          Choisissez l'axe où vous vous sentez le plus fragile :
        </p>
        <div className="space-y-2">
          {screen.choices.map((c) => (
            <button
              key={c}
              data-testid={`radar-choice-${c}`}
              onClick={() => setSelected(c)}
              className={`w-full text-left p-3 rounded-xl border-2 transition-all text-sm font-medium ${
                selected === c
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-slate-200 text-body hover:border-slate-300"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <Button
        data-testid="save-btn"
        onClick={handleSave}
        disabled={!selected || saving}
        className="rounded-full bg-primary hover:bg-primary-hover text-white px-8"
      >
        {saving ? "Enregistrement..." : "Valider"}
      </Button>
    </div>
  );
}
