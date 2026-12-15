import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start";
import { deleteCookie, getCookie, getRequestHeaders, setCookie } from "@tanstack/react-start/server";
import { env, waitUntil } from "cloudflare:workers";
import { Pool } from "pg";
import type { ContextUser } from "./types";
import { account, exercises } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { getDb } from "./data/db";
import { createAuth } from "./lib/auth";
import { setupNewUser } from "./data/new-user-setup";
import { PREVIEW_USER_ID, previewUser } from "./lib/preview-utils";
import { TEST_USER_ID } from "./lib/test-utils/playwright-utils";

const USER_SETUP_COOKIE_NAME = "usr-setup";
const USER_ID_SETUP_COOKIE_VALUE = "usr-id";

const kvUserAccountKey = (userId: string) => `user-account-loookup-${userId}`;

const globalContextMiddleware = createMiddleware().server(async ({ next }) => {
  console.log("PREVIEW BRANCH");
  console.log("PREVIEW BRANCH");
  console.log("PREVIEW BRANCH");
  console.log("PREVIEW BRANCH");
  try {
    const pool = new Pool({
      connectionString: env.HYPERDRIVE.connectionString,
    });

    const db = getDb(pool);

    // start a db command as soon as humanly possible
    db.select().from(exercises).limit(1);

    const auth = createAuth(pool);

    const session = await executeAndMeasure("get session", () =>
      auth.api.getSession({
        headers: getRequestHeaders(),
      }),
    );

    const loggedIn = !!session;
    let currentUser: ContextUser | null = null;
    let userId: string | null = null;

    if (env.IS_PREVIEW) {
      // cloudflare feature branch preview
      userId = PREVIEW_USER_ID;
      await setupNewUser(db, previewUser);
    } else if (userId === TEST_USER_ID) {
      // playwright tests - don't set up seed data
      userId = TEST_USER_ID;
    } else if (loggedIn) {
      userId = await executeAndMeasure("get logged in user info with kv", () =>
        env.KV.get(kvUserAccountKey(session.user.id), { cacheTtl: 60 * 60 * 24 * 30 }),
      );

      if (!userId) {
        const [loggedInAccount] = await executeAndMeasure("query logged in user info", () =>
          db.select().from(account).where(eq(account.userId, session.user.id)),
        );

        userId = loggedInAccount.accountId;

        waitUntil(
          executeAndMeasure("put logged in user info with kv", () =>
            env.KV.put(kvUserAccountKey(session.user.id), loggedInAccount.accountId, {
              expirationTtl: 60 * 60 * 24 * 30,
            }).catch(() => {}),
          ),
        );
      }
      if (!userId) {
        throw "Unable to resolve userId";
      }

      currentUser = {
        id: userId,
        name: session.user.name,
        image: session.user.image,
      };

      const userIdSetupValue = getCookie(USER_ID_SETUP_COOKIE_VALUE);
      const userSetupValue = getCookie(USER_SETUP_COOKIE_NAME);

      if (!userSetupValue || userIdSetupValue != userId) {
        await setupNewUser(db, currentUser);
        setCookie(USER_SETUP_COOKIE_NAME, "1");
        setCookie(USER_ID_SETUP_COOKIE_VALUE, userId);
      }
    } else {
      deleteCookie(USER_SETUP_COOKIE_NAME);
      deleteCookie(USER_ID_SETUP_COOKIE_VALUE);
    }

    return next({
      context: {
        db,
        auth,
        loggedIn,
        user: currentUser,
        userId,
      },
    });
  } catch (error) {
    console.log({ msg: "Error in root context middleware", error });
    throw error;
  }
});

async function executeAndMeasure<T>(name: string, fn: () => Promise<T>) {
  let result: T | undefined;
  const start = performance.now();
  try {
    result = await fn();
  } catch (error: any) {
    console.log({ msg: `Error in executeAndMeasure ${name}`, error: error.toString() });
    throw error;
  }
  const end = performance.now();

  console.log(`${name} took ${end - start}ms`);

  return result;
}

const csrfMiddleware = createCsrfMiddleware({
  filter: ctx => ctx.handlerType === "serverFn",
});

export const errorLoggingMiddleware = createMiddleware({ type: "request" }).server(async ({ next }) => {
  try {
    return await next();
  } catch (err) {
    console.error("REQUEST ERROR", dumpError(err));
    throw err;
  }
});

function dumpError(err: unknown): any {
  if (err instanceof Error) {
    return {
      name: err.name,
      message: err.message,
      stack: err.stack,
      cause: dumpError(err.cause),
      keys: Object.keys(err),
      raw: String(err),
    };
  }

  return err;
}

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, globalContextMiddleware, errorLoggingMiddleware],
  functionMiddleware: [],
}));
