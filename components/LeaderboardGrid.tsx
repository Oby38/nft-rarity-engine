"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TokenCard } from "./TokenCard";
import { SearchBar } from "./SearchBar";
import { SortControls } from "./SortControls";

interface Token {
  tokenId: string;
  rarityRank: number | null;
  rarityScore: number | null;
  traits: { id: number; traitType: string; traitValue: string }[];
}

interface ApiResponse {
  data: Token[];
  meta: { page: number; limit: number; total: number; pages: number };
}

async function fetchTokens(page: number, sort: "rank" | "score", search: string): Promise<ApiResponse> {
  const params = new URLSearchParams({ page: String(page), sort, limit: "20" });
  if (search) params.set("search", search);
  const res = await fetch(`/api/tokens?${params}`);
  if (!res.ok) throw new Error("Failed to fetch tokens");
  return res.json();
}

export function LeaderboardGrid() {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<"rank" | "score">("rank");
  const [search, setSearch] = useState("");
  const [tokens, setTokens] = useState<Token[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const { data, isFetching } = useQuery({
    queryKey: ["tokens", page, sort, search],
    queryFn: () => fetchTokens(page, sort, search),
  });

  // Reset on filter change
  useEffect(() => {
    setTokens([]);
    setPage(1);
    setHasMore(true);
  }, [sort, search]);

  // Append new page results
  useEffect(() => {
    if (!data) return;
    setTokens((prev) => (page === 1 ? data.data : [...prev, ...data.data]));
    setHasMore(page < data.meta.pages);
  }, [data, page]);

  // Infinite scroll via IntersectionObserver
  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasMore && !isFetching) {
        setPage((p) => p + 1);
      }
    },
    [hasMore, isFetching]
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersect, { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect]);

  const totalSupply = data?.meta.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4">
        <SearchBar value={search} onChange={setSearch} />
        <SortControls value={sort} onChange={setSort} />
        {totalSupply > 0 && (
          <span className="text-white/40 text-sm ml-auto">{totalSupply} tokens</span>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tokens.map((token) => (
          <TokenCard key={token.tokenId} token={token} totalSupply={totalSupply} />
        ))}
      </div>

      {/* Empty state */}
      {!isFetching && tokens.length === 0 && (
        <p className="text-center text-white/40 py-16">No tokens found.</p>
      )}

      {/* Loading indicator */}
      {isFetching && (
        <p className="text-center text-white/40 text-sm py-4">Loading…</p>
      )}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-1" aria-hidden />
    </div>
  );
}
