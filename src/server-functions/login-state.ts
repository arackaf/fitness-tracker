import { createServerFn } from "@tanstack/react-start";

import { env } from "cloudflare:workers";

export const getLoginStateServerFn = createServerFn({ method: "POST" }).handler(async ({ context }) => {
  return {
    isAdmin: context.userId === "106394015208813116232",
    loggedIn: env.IS_PREVIEW || context.loggedIn,
  };
});

export { getLoginStateQueryOptions } from "./login-state-query-options";
