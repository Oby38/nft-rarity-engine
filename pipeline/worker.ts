import "dotenv/config";
import { SorobanIngestor } from "./ingestor";
import { createRedisConnection, createMintQueue, createMintWorker } from "./queue";
import { logger } from "./logger";

const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS ?? 5000);

async function main() {
  const rpcUrl = process.env.SOROBAN_RPC_URL;
  const contractId = process.env.CONTRACT_ID;

  if (!rpcUrl || !contractId) {
    logger.error("SOROBAN_RPC_URL and CONTRACT_ID must be set");
    process.exit(1);
  }

  const redis = createRedisConnection();
  const queue = createMintQueue(redis);
  const worker = createMintWorker(redis);
  const ingestor = new SorobanIngestor(rpcUrl, contractId);

  worker.on("completed", (job) => logger.info({ jobId: job.id }, "Job completed"));
  worker.on("failed", (job, err) => logger.error({ jobId: job?.id, err }, "Job failed"));

  logger.info({ contractId, pollIntervalMs: POLL_INTERVAL_MS }, "Pipeline started");

  // Poll loop
  const poll = async () => {
    const events = await ingestor.pollMintEvents();
    if (events.length > 0) {
      logger.info({ count: events.length }, "Queuing mint events");
      await Promise.all(events.map((e) => queue.add("mint", e, { attempts: 3, backoff: { type: "exponential", delay: 1000 } })));
    }
  };

  await poll();
  const interval = setInterval(poll, POLL_INTERVAL_MS);

  const shutdown = async () => {
    logger.info("Shutting down pipeline...");
    clearInterval(interval);
    await worker.close();
    await queue.close();
    await redis.quit();
    process.exit(0);
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((err) => {
  logger.error(err, "Pipeline crashed");
  process.exit(1);
});
