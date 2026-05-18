import Link from "next/link";
import { RankBadge } from "./RankBadge";
import { TraitPill } from "./TraitPill";

interface TokenCardProps {
  token: {
    tokenId: string;
    rarityRank: number | null;
    rarityScore: number | string | null;
    traits: { id: number; traitType: string; traitValue: string }[];
  };
  totalSupply: number;
}

export function TokenCard({ token, totalSupply }: TokenCardProps) {
  return (
    <Link
      href={`/token/${encodeURIComponent(token.tokenId)}`}
      className="block bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold text-sm truncate">{token.tokenId}</span>
        <RankBadge rank={token.rarityRank} totalSupply={totalSupply} />
      </div>

      <p className="text-white/40 text-xs">
        Score: <span className="text-white/70">{Number(token.rarityScore ?? 0).toFixed(2)}</span>
      </p>

      <div className="flex flex-wrap gap-1.5">
        {token.traits.slice(0, 4).map((t) => (
          <TraitPill key={t.id} type={t.traitType} value={t.traitValue} />
        ))}
        {token.traits.length > 4 && (
          <span className="text-white/30 text-xs self-end">+{token.traits.length - 4} more</span>
        )}
      </div>
    </Link>
  );
}
