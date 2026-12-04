import { HeadContent, Scripts, createRootRouteWithContext } from "@tanstack/react-router";

import { ThemeProvider } from "../components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { lazy, Suspense } from "react";

import appCss from "../styles.css?url";

import type { QueryClient } from "@tanstack/react-query";

import { getLoginStateQueryOptions } from "@/server-functions/login-state";

// Only loaded (and only bundled) when running with MSW enabled
const MswFlagsPanel =
  import.meta.env.VITE_MSW === "true"
    ? lazy(() => import("@/msw-utils/MswFlagsPanel").then(m => ({ default: m.MswFlagsPanel })))
    : null;

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  loader: ({ context }) => {
    const { queryClient } = context;
    queryClient.query(getLoginStateQueryOptions());
  },
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <Toaster />
          {MswFlagsPanel && (
            <Suspense fallback={null}>
              <MswFlagsPanel />
            </Suspense>
          )}
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
