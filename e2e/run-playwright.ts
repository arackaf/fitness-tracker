// Runs Playwright against a throwaway Postgres in a testcontainer instead of the local dev database.
// Usage: npm run test-e2e-localized [-- any playwright args]
import { spawn } from "node:child_process";

import { PostgreSqlContainer } from "@testcontainers/postgresql";

import { pushSchema } from "../src/lib/test-utils/drizzle-utils.ts";

const container = await new PostgreSqlContainer("postgres:18-alpine").start();

let exitCode = 1;
try {
  const databaseUrl = container.getConnectionUri();
  await pushSchema(databaseUrl);

  exitCode = await new Promise<number>(resolve => {
    const playwright = spawn("npx", ["playwright", "test", ...process.argv.slice(2)], {
      stdio: "inherit",
      env: {
        ...process.env,
        // Read by the Cloudflare plugin for the dev server's Hyperdrive binding, and by the auth fixture.
        // Set here so it wins over the value in .env.local.
        CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: databaseUrl,
      },
    });
    playwright.on("exit", code => resolve(code ?? 1));
  });
} finally {
  await container.stop();
}

process.exit(exitCode);
