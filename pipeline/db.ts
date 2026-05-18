import { PrismaClient, Prisma } from "@prisma/client";

// Singleton Prisma client
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"] });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// ── Token helpers ────────────────────────────────────────────────────────────

export type TokenWithTraits = Prisma.TokenGetPayload<{ include: { traits: true } }>;

export async function upsertToken(data: {
  tokenId: string;
  contractId: string;
  owner?: string;
  mintedAt?: Date;
  metadata?: Record<string, unknown>;
  traits: { traitType: string; traitValue: string }[];
}): Promise<TokenWithTraits> {
  return prisma.token.upsert({
    where: { tokenId: data.tokenId },
    create: {
      tokenId: data.tokenId,
      contractId: data.contractId,
      owner: data.owner,
      mintedAt: data.mintedAt ?? new Date(),
      metadata: data.metadata as Prisma.InputJsonValue,
      traits: { create: data.traits },
    },
    update: {
      owner: data.owner,
      metadata: data.metadata as Prisma.InputJsonValue,
    },
    include: { traits: true },
  });
}

export async function updateTokenRarity(
  tokenId: string,
  rarityScore: number,
  rarityRank: number
) {
  return prisma.token.update({
    where: { tokenId },
    data: { rarityScore, rarityRank },
  });
}

// ── Trait stat helpers ───────────────────────────────────────────────────────

export async function rebuildTraitStats() {
  const [allTraits, totalSupply] = await Promise.all([
    prisma.trait.findMany(),
    prisma.token.count(),
  ]);

  const counts = new Map<string, number>();
  for (const t of allTraits) {
    const key = `${t.traitType}::${t.traitValue}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  await prisma.$transaction(
    [...counts.entries()].map(([key, count]) => {
      const [traitType, traitValue] = key.split("::");
      return prisma.traitStat.upsert({
        where: { traitType_traitValue: { traitType, traitValue } },
        create: { traitType, traitValue, count, frequency: count / totalSupply },
        update: { count, frequency: count / totalSupply },
      });
    })
  );

  return { totalSupply, traitCount: counts.size };
}

export async function updateCollectionStats(totalSupply: number) {
  return prisma.collectionStat.upsert({
    where: { id: 1 },
    create: { id: 1, totalSupply, lastMintAt: new Date() },
    update: { totalSupply, lastMintAt: new Date() },
  });
}

// ── Rank helpers ─────────────────────────────────────────────────────────────

export async function recomputeAllRanks() {
  const tokens = await prisma.token.findMany({
    orderBy: { rarityScore: "desc" },
    select: { tokenId: true },
  });

  await prisma.$transaction(
    tokens.map((t, i) =>
      prisma.token.update({ where: { tokenId: t.tokenId }, data: { rarityRank: i + 1 } })
    )
  );
}
