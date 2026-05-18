import { NextResponse } from "next/server";
import { prisma } from "@/pipeline/db";

export async function GET() {
  const [stat, topToken] = await Promise.all([
    prisma.collectionStat.findUnique({ where: { id: 1 } }),
    prisma.token.findFirst({ where: { rarityRank: 1 }, select: { tokenId: true, rarityScore: true } }),
  ]);

  return NextResponse.json({
    totalSupply: stat?.totalSupply ?? 0,
    lastMintAt: stat?.lastMintAt ?? null,
    topToken,
  });
}
