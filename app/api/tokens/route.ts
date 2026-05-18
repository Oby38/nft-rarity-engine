import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/pipeline/db";
import { z } from "zod";

const QuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["rank", "score"]).default("rank"),
  search: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const parsed = QuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { page, limit, sort, search } = parsed.data;
  const skip = (page - 1) * limit;

  const where = search ? { tokenId: { contains: search, mode: "insensitive" as const } } : {};
  const orderBy = sort === "rank" ? { rarityRank: "asc" as const } : { rarityScore: "desc" as const };

  const [tokens, total] = await Promise.all([
    prisma.token.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { traits: true },
    }),
    prisma.token.count({ where }),
  ]);

  return NextResponse.json({
    data: tokens,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}
