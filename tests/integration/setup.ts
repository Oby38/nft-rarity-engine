// tests/integration/setup.ts
// Runs once before all integration tests.
// Requires DATABASE_URL and REDIS_URL to be set in .env.test

import { execSync } from "child_process";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.test" });

export default async function globalSetup() {
  console.log("\n[integration] Running Prisma migrations on test DB...");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}
