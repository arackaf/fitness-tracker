import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

async function enableMocking() {
  if (import.meta.env.VITE_MSW !== "true") {
    return;
  }
  const { startMsw } = await import("./msw-utils/browser");
  await startMsw();
}

enableMocking().then(() => {
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <StartClient />
      </StrictMode>,
    );
  });
});
