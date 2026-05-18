"use client";

import { useQuery } from "@tanstack/react-query";

interface Stats {
  totalSupply: number;
  lastMintAt: string | null;
  topToken: { tokenId: string; rarityScore: number } | null;
}

export function CollectionStats() {
  const { data } = useQuery<Stats>({
    queryKey: ["stats"],
    queryFn: () => fetch("/api/stats").then((r) => r.json()),
    refetchInterval: 15_000,
  });

  if (!data) return null;

  return (
    <div className="grid grid-cols-3 gap-4 text-center">
      {[
        { label: "Total Supply", value: data.totalSupply.toLocaleString() },
        {
          label: "Last Mint",
          value: data.lastMintAt ? new Date(data.lastMintAt).toLocaleTimeString() : "—",
        },
        { label: "Rarest Token", value: data.topToken?.tokenId ?? "—" },
      ].map(({ label, value }) => (
        <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-white/40 text-xs uppercase tracking-wider">{label}</p>
          <p className="font-semibold mt-1 truncate">{value}</p>
        </div>
      ))}
    </div>
  );
}
