import { setupWorker } from "msw/browser";

import { mswErrorFlags } from "./error-flags";
import { handlers } from "./handlers";

declare global {
  interface Window {
    mswErrorFlags?: typeof mswErrorFlags;
  }
}

export async function startMsw() {
  const worker = setupWorker(...handlers);
  await worker.start({ onUnhandledFrame: "bypass" });

  // Toggle errors from the devtools console, e.g. `mswErrorFlags.exercises = true`
  window.mswErrorFlags = mswErrorFlags;
}
