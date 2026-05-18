import { prisma, upsertToken, rebuildTraitStats, updateCollectionStats } from "../../pipeline/db";

describe("pipeline/db integration", () => {
  afterAll(() => prisma.$disconnect());

  it("upserts a token and its traits", async () => {
    const token = await upsertToken({
      tokenId: "INT_TEST_001",
      contractId: "TEST_CONTRACT",
      owner: "GTEST",
      traits: [
        { traitType: "Background", traitValue: "Red" },
        { traitType: "Eyes", traitValue: "Laser" },
      ],
    });

    expect(token.tokenId).toBe("INT_TEST_001");
    expect(token.traits).toHaveLength(2);
  });

  it("rebuilds trait stats correctly", async () => {
    const { totalSupply, traitCount } = await rebuildTraitStats();
    expect(totalSupply).toBeGreaterThan(0);
    expect(traitCount).toBeGreaterThan(0);
  });

  it("updates collection stats", async () => {
    await updateCollectionStats(1);
    const stat = await prisma.collectionStat.findUnique({ where: { id: 1 } });
    expect(stat?.totalSupply).toBe(1);
  });
});
