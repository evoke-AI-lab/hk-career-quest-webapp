import type { Key } from "../../lib/i18n.ts";
import type { Lang } from "../types/career.ts";

/** What each error code of the app's server (`askCoach` in server.mjs) says to the visitor. Any other code: "coachError". */
const TEXTS = new Map<unknown, Key>(Object.entries<Key>({
  credit_exhausted: "noCredit",
  ai_paused: "aiPaused",
  rate_limited: "rateLimited",
  usage_unavailable: "usageUnavailable",
  account_inactive: "accountInactive",
  ai_not_configured: "aiOff",
  app_without_ai: "aiOff",
  unauthenticated: "reload",
  invalid_request: "invalidPrompt",
  request_too_large: "invalidPrompt",
}));

export type PortalAnswer = { ok: true; reply: string } | { ok: false; error: Key };

/**
 * One question to the AI of the 365 portal, by way of this app's own server, which adds the visitor's identity. So there is no
 * key here, and the portal counts the call. `context` is the summary that the visitor chose to attach and saw. `path` is for tests.
 */
export async function askPortalCoach(
  context: string,
  question: string,
  lang: Lang,
  signal: AbortSignal,
  path = `${import.meta.env.BASE_URL}api/coach`,
): Promise<PortalAnswer> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang, question, context }),
      signal,
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (res.ok && typeof body?.reply === "string") return { ok: true, reply: body.reply };
    return { ok: false, error: TEXTS.get(body?.error?.code) ?? "coachError" };
  } catch {
    return { ok: false, error: "coachError" };
  }
}
