/**
 * Rarity scoring engine.
 *
 * Trait-frequency method (OpenRarity / Rarity Tools standard):
 *   TraitScore(t) = 1 / (count_with_trait / total_supply)
 *   TokenScore    = Σ TraitScore(t_i)
 *
 * Optional Jaccard distance for outlier detection:
 *   Jaccard(A, B) = 1 - |A ∩ B| / |A ∪ B|
 */

export interface TraitInput {
  traitType: string;
  traitValue: string;
}

export interface TraitFrequencyMap {
  [key: string]: number; // "type::value" → frequency (0–1)
}

/** Build a frequency map from raw trait stats. */
export function buildFrequencyMap(
  stats: { traitType: string; traitValue: string; frequency: number }[]
): TraitFrequencyMap {
  return Object.fromEntries(
    stats.map((s) => [`${s.traitType}::${s.traitValue}`, Number(s.frequency)])
  );
}

/** Compute rarity score for a single token. */
export function computeRarityScore(
  traits: TraitInput[],
  frequencyMap: TraitFrequencyMap
): number {
  return traits.reduce((sum, t) => {
    const freq = frequencyMap[`${t.traitType}::${t.traitValue}`] ?? 0;
    return sum + (freq > 0 ? 1 / freq : 0);
  }, 0);
}

/** Compute Jaccard distance between two trait sets (0 = identical, 1 = disjoint). */
export function jaccardDistance(a: TraitInput[], b: TraitInput[]): number {
  const setA = new Set(a.map((t) => `${t.traitType}::${t.traitValue}`));
  const setB = new Set(b.map((t) => `${t.traitType}::${t.traitValue}`));
  const intersection = [...setA].filter((x) => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : 1 - intersection / union;
}

/** Score all tokens and return them sorted by score descending (rank 1 = rarest). */
export function rankTokens(
  tokens: { tokenId: string; traits: TraitInput[] }[],
  frequencyMap: TraitFrequencyMap
): { tokenId: string; rarityScore: number; rarityRank: number }[] {
  const scored = tokens.map((t) => ({
    tokenId: t.tokenId,
    rarityScore: computeRarityScore(t.traits, frequencyMap),
  }));

  scored.sort((a, b) => b.rarityScore - a.rarityScore);

  return scored.map((t, i) => ({ ...t, rarityRank: i + 1 }));
}
