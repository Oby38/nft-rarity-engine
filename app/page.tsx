import { Suspense } from "react";
import { LeaderboardGrid } from "@/components/LeaderboardGrid";
import { CollectionStats } from "@/components/CollectionStats";

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="text-center space-y-3 py-6">
        <h1 className="text-4xl font-extrabold tracking-tight">Rarity Leaderboard</h1>
        <p className="text-white/60 max-w-xl mx-auto text-sm">
          Every NFT ranked by trait frequency. Rarer traits = higher score.
          Rankings update automatically with each new mint.
        </p>
      </section>

      {/* Collection stats bar */}
      <Suspense fallback={null}>
        <CollectionStats />
      </Suspense>

      {/* Main grid */}
      <LeaderboardGrid />
    </div>
  );
}
