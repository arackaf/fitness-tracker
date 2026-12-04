import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

async function enableMocking() {
  if (import.meta.env.VITE_MSW === "true") {
    const { startMsw } = await import("./msw-utils/browser");
    await startMsw();
  } else if (import.meta.env.DEV) {
    // MSW is off for this session: remove any MSW worker left registered by a previous `dev-msw` run
    void unregisterMswWorker();
  }
}

async function unregisterMswWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter(registration =>
        [registration.active, registration.waiting, registration.installing].some(worker =>
          worker?.scriptURL.endsWith("/mockServiceWorker.js"),
        ),
      )
      .map(registration => registration.unregister()),
  );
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
