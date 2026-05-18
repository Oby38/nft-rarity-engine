interface RankBadgeProps {
  rank: number | null;
  totalSupply: number;
}

function getTier(rank: number, total: number): { label: string; className: string } {
  if (total === 0 || rank === null) return { label: "—", className: "bg-white/10 text-white/50" };
  const pct = rank / total;
  if (pct <= 0.01) return { label: "Gold", className: "bg-yellow-400 text-black" };
  if (pct <= 0.1) return { label: "Silver", className: "bg-gray-300 text-black" };
  if (pct <= 0.25) return { label: "Bronze", className: "bg-amber-600 text-white" };
  return { label: `#${rank}`, className: "bg-white/10 text-white" };
}

export function RankBadge({ rank, totalSupply }: RankBadgeProps) {
  const { label, className } = getTier(rank ?? 0, totalSupply);
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}>
      {rank ? `#${rank}` : "—"} {label !== `#${rank}` && `· ${label}`}
    </span>
  );
}
