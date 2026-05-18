"use client";

interface SortControlsProps {
  value: "rank" | "score";
  onChange: (value: "rank" | "score") => void;
}

export function SortControls({ value, onChange }: SortControlsProps) {
  return (
    <div className="flex gap-2" role="group" aria-label="Sort order">
      {(["rank", "score"] as const).map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            value === opt
              ? "bg-white text-black"
              : "bg-white/5 text-white/60 hover:bg-white/10"
          }`}
          aria-pressed={value === opt}
        >
          {opt === "rank" ? "Rarity Rank" : "Score"}
        </button>
      ))}
    </div>
  );
}
