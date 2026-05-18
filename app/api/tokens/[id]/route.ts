import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/pipeline/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await prisma.token.findUnique({
    where: { tokenId: params.id },
    include: { traits: true },
  });

  if (!token) {
    return NextResponse.json({ error: "Token not found" }, { status: 404 });
  }

  // Attach frequency for each trait
  const traitStats = await prisma.traitStat.findMany({
    where: {
      OR: token.traits.map((t) => ({
        traitType: t.traitType,
        traitValue: t.traitValue,
      })),
    },
  });

  const statsMap = Object.fromEntries(
    traitStats.map((s) => [`${s.traitType}::${s.traitValue}`, s])
  );

  const traitsWithStats = token.traits.map((t) => ({
    ...t,
    stat: statsMap[`${t.traitType}::${t.traitValue}`] ?? null,
  }));

  return NextResponse.json({ ...token, traits: traitsWithStats });
}
