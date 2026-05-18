import { NextResponse } from "next/server";
import { prisma } from "@/pipeline/db";

export async function GET() {
  const stats = await prisma.traitStat.findMany({
    orderBy: [{ traitType: "asc" }, { frequency: "desc" }],
  });

  // Group by traitType
  const grouped: Record<string, typeof stats> = {};
  for (const s of stats) {
    (grouped[s.traitType] ??= []).push(s);
  }

  return NextResponse.json({ data: grouped });
}
