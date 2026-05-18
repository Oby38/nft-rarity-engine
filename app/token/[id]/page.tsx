import { notFound } from "next/navigation";
import { RankBadge } from "@/components/RankBadge";
import { TraitPill } from "@/components/TraitPill";

interface TokenDetailPageProps {
  params: { id: string };
}

async function getToken(id: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/tokens/${encodeURIComponent(id)}`,
    { next: { revalidate: 30 } }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch token");
  return res.json();
}

export default async function TokenDetailPage({ params }: TokenDetailPageProps) {
  const token = await getToken(params.id);
  if (!token) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <RankBadge rank={token.rarityRank} totalSupply={0} />
        <div>
          <h1 className="text-2xl font-bold">{token.tokenId}</h1>
          <p className="text-white/50 text-sm">Score: {Number(token.rarityScore).toFixed(2)}</p>
        </div>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Traits</h2>
        <div className="flex flex-wrap gap-2">
          {token.traits.map((t: { id: number; traitType: string; traitValue: string; stat?: { frequency: number } }) => (
            <TraitPill
              key={t.id}
              type={t.traitType}
              value={t.traitValue}
              frequency={t.stat ? Number(t.stat.frequency) : undefined}
            />
          ))}
        </div>
      </section>

      {token.metadata && (
        <section>
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Metadata</h2>
          <pre className="bg-white/5 rounded-lg p-4 text-xs overflow-auto">
            {JSON.stringify(token.metadata, null, 2)}
          </pre>
        </section>
      )}
    </div>
  );
}
