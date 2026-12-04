import { http, HttpResponse, passthrough } from "msw";

import { MSW_ERROR_FLAGS, mswErrorFlags, type MswErrorFlag } from "./error-flags";

// Returns a 500 when the flag is set; otherwise lets the request through to the real API untouched.
const errorIfFlagged = (flag: MswErrorFlag) => () =>
  mswErrorFlags[flag]
    ? HttpResponse.json({ error: true, message: `MSW error flag "${flag}" is set` }, { status: 500 })
    : passthrough();

export const handlers = [
  http.get("*/api/exercises", errorIfFlagged(MSW_ERROR_FLAGS.exercises)),
  http.get("*/api/muscle-groups", errorIfFlagged(MSW_ERROR_FLAGS.muscleGroups)),
];
