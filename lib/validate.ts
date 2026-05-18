import { z, ZodSchema } from "zod";
import { NextRequest, NextResponse } from "next/server";

/** Parse and validate URL search params against a Zod schema. Returns data or a 400 response. */
export function parseSearchParams<T>(
  req: NextRequest,
  schema: ZodSchema<T>
): { data: T; error: null } | { data: null; error: NextResponse } {
  const raw = Object.fromEntries(req.nextUrl.searchParams);
  const result = schema.safeParse(raw);
  if (!result.success) {
    return {
      data: null,
      error: NextResponse.json({ error: result.error.flatten() }, { status: 400 }),
    };
  }
  return { data: result.data, error: null };
}

// Common reusable schemas
export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const SortSchema = z.object({
  sort: z.enum(["rank", "score"]).default("rank"),
});
