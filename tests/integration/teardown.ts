// tests/integration/teardown.ts
import { PrismaClient } from "@prisma/client";

export default async function globalTeardown() {
  const prisma = new PrismaClient();
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE traits, tokens, trait_stats, collection_stats RESTART IDENTITY CASCADE
  `);
  await prisma.$disconnect();
}
