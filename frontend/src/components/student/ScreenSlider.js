import React from "react";
import { Slider } from "@/components/ui/slider";

const labels = { 1: "Pas du tout", 2: "Un peu", 3: "Moyen", 4: "Bien", 5: "Très à l'aise" };

export default function ScreenSlider({ label, value, onChange, min = 1, max = 5 }) {
  return (
    <div className="space-y-3" data-testid="screen-slider">
      <p className="text-sm font-medium text-heading leading-relaxed">{label}</p>
      <div className="px-1">
        <Slider
          value={[value]}
          onValueChange={([v]) => onChange(v)}
          min={min}
          max={max}
          step={1}
          className="[&_[role=slider]]:h-6 [&_[role=slider]]:w-6 [&_[role=slider]]:bg-primary [&_[role=slider]]:border-2 [&_[role=slider]]:border-white [&_[role=slider]]:shadow-md"
        />
      </div>
      <div className="flex justify-between text-xs text-muted px-1">
        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
          <span key={n} className={n === value ? "text-primary font-bold" : ""}>{n}</span>
        ))}
      </div>
      <p className="text-center text-sm font-medium text-primary">{labels[value] || value}</p>
    </div>
  );
}
