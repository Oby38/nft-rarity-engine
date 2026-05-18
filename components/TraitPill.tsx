interface TraitPillProps {
  type: string;
  value: string;
  frequency?: number;
}

export function TraitPill({ type, value, frequency }: TraitPillProps) {
  return (
    <span className="inline-flex flex-col items-start bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs">
      <span className="text-white/40 uppercase tracking-wider text-[10px]">{type}</span>
      <span className="font-medium">{value}</span>
      {frequency !== undefined && (
        <span className="text-white/40">{(frequency * 100).toFixed(1)}%</span>
      )}
    </span>
  );
}
