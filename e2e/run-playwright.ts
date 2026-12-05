// Runs Playwright against a throwaway Postgres in a testcontainer instead of the local dev database.
// Usage: npm run test-e2e-localized [-- any playwright args]
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";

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
        // Everything the dev server and the auth fixture need, so no .env files are required (e.g. in CI).
        // These win over any values in .env / .env.local.
        CLOUDFLARE_INCLUDE_PROCESS_ENV: "true", // expose these vars to the worker as `env`
        CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: databaseUrl,
        // Throwaway secret shared by the dev server and the fixture, so fixture-made sessions validate
        BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
        BETTER_AUTH_URL: "http://localhost:3100",
      },
    });
    playwright.on("exit", code => resolve(code ?? 1));
  });
} finally {
  await container.stop();
}

process.exit(exitCode);
