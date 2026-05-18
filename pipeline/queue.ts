import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { MintEvent } from "./ingestor";
import { upsertToken, rebuildTraitStats, updateCollectionStats, recomputeAllRanks } from "./db";
import { buildFrequencyMap, rankTokens } from "./rarity";
import { prisma } from "./db";
import { logger } from "./logger";

export const QUEUE_NAME = "mint-events";

export function createRedisConnection() {
  return new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: null,
  });
}

export function createMintQueue(connection: IORedis) {
  return new Queue<MintEvent>(QUEUE_NAME, { connection });
}

export function createMintWorker(connection: IORedis) {
  return new Worker<MintEvent>(
    QUEUE_NAME,
    async (job: Job<MintEvent>) => {
      const event = job.data;
      logger.info({ tokenId: event.tokenId }, "Processing mint event");

      // 1. Persist token + traits
      await upsertToken(event);

      // 2. Rebuild trait frequency stats
      const { totalSupply } = await rebuildTraitStats();
      await updateCollectionStats(totalSupply);

      // 3. Recompute rarity scores for all tokens
      const [tokens, stats] = await Promise.all([
        prisma.token.findMany({ include: { traits: true } }),
        prisma.traitStat.findMany(),
      ]);

      const freqMap = buildFrequencyMap(
        stats.map((s) => ({ ...s, frequency: Number(s.frequency) }))
      );
      const ranked = rankTokens(tokens, freqMap);

      await Promise.all(
        ranked.map((r) =>
          prisma.token.update({
            where: { tokenId: r.tokenId },
            data: { rarityScore: r.rarityScore, rarityRank: r.rarityRank },
          })
        )
      );

      logger.info({ tokenId: event.tokenId, totalSupply }, "Mint processed");
    },
    {
      connection,
      concurrency: Number(process.env.QUEUE_CONCURRENCY ?? 5),
    }
  );
}
