import {
  buildFrequencyMap,
  computeRarityScore,
  jaccardDistance,
  rankTokens,
} from "../../pipeline/rarity";

const stats = [
  { traitType: "Background", traitValue: "Gold", frequency: 0.02 },
  { traitType: "Background", traitValue: "Blue", frequency: 0.5 },
  { traitType: "Eyes", traitValue: "Laser", frequency: 0.05 },
  { traitType: "Eyes", traitValue: "Normal", frequency: 0.8 },
];

describe("buildFrequencyMap", () => {
  it("builds a key-value map from trait stats", () => {
    const map = buildFrequencyMap(stats);
    expect(map["Background::Gold"]).toBe(0.02);
    expect(map["Eyes::Normal"]).toBe(0.8);
  });
});

describe("computeRarityScore", () => {
  const freqMap = buildFrequencyMap(stats);

  it("sums inverse frequencies for each trait", () => {
    const score = computeRarityScore(
      [
        { traitType: "Background", traitValue: "Gold" },
        { traitType: "Eyes", traitValue: "Laser" },
      ],
      freqMap
    );
    // 1/0.02 + 1/0.05 = 50 + 20 = 70
    expect(score).toBeCloseTo(70);
  });

  it("returns 0 for unknown traits", () => {
    const score = computeRarityScore(
      [{ traitType: "Unknown", traitValue: "X" }],
      freqMap
    );
    expect(score).toBe(0);
  });

  it("returns 0 for empty traits", () => {
    expect(computeRarityScore([], freqMap)).toBe(0);
  });
});

describe("jaccardDistance", () => {
  it("returns 0 for identical sets", () => {
    const traits = [{ traitType: "Eyes", traitValue: "Laser" }];
    expect(jaccardDistance(traits, traits)).toBe(0);
  });

  it("returns 1 for completely disjoint sets", () => {
    const a = [{ traitType: "Eyes", traitValue: "Laser" }];
    const b = [{ traitType: "Background", traitValue: "Gold" }];
    expect(jaccardDistance(a, b)).toBe(1);
  });

  it("returns 0.5 for 50% overlap", () => {
    const a = [
      { traitType: "Eyes", traitValue: "Laser" },
      { traitType: "Background", traitValue: "Gold" },
    ];
    const b = [
      { traitType: "Eyes", traitValue: "Laser" },
      { traitType: "Background", traitValue: "Blue" },
    ];
    expect(jaccardDistance(a, b)).toBeCloseTo(0.667, 2);
  });
});

describe("rankTokens", () => {
  const freqMap = buildFrequencyMap(stats);

  it("assigns rank 1 to the highest-scoring token", () => {
    const tokens = [
      { tokenId: "A", traits: [{ traitType: "Background", traitValue: "Blue" }] },
      { tokenId: "B", traits: [{ traitType: "Background", traitValue: "Gold" }] },
    ];
    const ranked = rankTokens(tokens, freqMap);
    expect(ranked.find((t) => t.tokenId === "B")?.rarityRank).toBe(1);
    expect(ranked.find((t) => t.tokenId === "A")?.rarityRank).toBe(2);
  });

  it("assigns sequential ranks with no gaps", () => {
    const tokens = Array.from({ length: 5 }, (_, i) => ({
      tokenId: `T${i}`,
      traits: [{ traitType: "Eyes", traitValue: i % 2 === 0 ? "Laser" : "Normal" }],
    }));
    const ranked = rankTokens(tokens, freqMap);
    const ranks = ranked.map((t) => t.rarityRank).sort((a, b) => a - b);
    expect(ranks).toEqual([1, 2, 3, 4, 5]);
  });
});
