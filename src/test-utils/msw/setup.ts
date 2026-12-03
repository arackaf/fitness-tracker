import type { RequestHandler } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";

/**
 * Starts an MSW server for the calling test file, with only the handlers it passes in.
 * Call at the top level of a test file. Returns the server so tests can override
 * handlers with `server.use(...)`; overrides reset after each test.
 */
export function setupMsw(...handlers: RequestHandler[]) {
  const server = setupServer(...handlers);

  beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  return server;
}
