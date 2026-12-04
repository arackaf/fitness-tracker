import { defineConfig, devices } from "@playwright/test";

// Its own port, and never reuse a running server: a reused server could be pointed at a different
// database than this run expects (local dev DB vs. the testcontainer from e2e/run-playwright.ts).
const port = 3100;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx vite dev --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
