import type { SupabaseClient, User } from "@supabase/supabase-js";

/**
 * Telling "signed out" apart from "couldn't ask".
 *
 * `supabase.auth.getUser()` answers both questions with the same shape, and
 * the app has always treated every unhappy answer as "signed out". That is
 * right for a missing session and wrong for an unreachable database: when
 * Supabase is asleep or unwell, the call throws, nothing catches it, and the
 * proxy runs on every single request — so the whole app, including the public
 * landing page and the quiz, served Next.js's bare error screen.
 *
 * It happened for real. The project paused four times between September and
 * December 2026, and during each one anyone arriving from Jen's website met a
 * page that looked abandoned rather than one that explained itself.
 *
 * So: ask, and say which of the two answers we got.
 */
export type UserProbe = {
  user: User | null;
  /** False only when Supabase could not be reached at all. */
  reachable: boolean;
};

/**
 * Does this error mean "the database didn't answer", rather than "it answered,
 * and the answer is that nobody is signed in"?
 *
 * Supabase's client wraps a failed fetch as AuthRetryableFetchError, which
 * carries status 0. A missing session is AuthSessionMissingError with a 4xx.
 * Both the name and the status are checked because either could change, and
 * guessing wrong in the cautious direction only costs an honest error page.
 */
function looksUnreachable(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = String((error as { name?: unknown }).name ?? "");
  const status = (error as { status?: unknown }).status;
  const message = String((error as { message?: unknown }).message ?? "");

  if (/retryable|networkerror|fetch/i.test(name)) return true;
  // "Load failed" is Safari's wording for a failed fetch and carries no useful
  // name, so the message is the only signal. A unit test caught this: without
  // it, an iPhone client during an outage saw raw browser text.
  if (/fetch failed|load failed|network|econnrefused|enotfound|timed? ?out/i.test(message)) return true;
  if (typeof status === "number" && (status === 0 || status >= 500)) return true;
  return false;
}

/** Read the signed-in user, without turning an outage into a crash. */
export async function probeUser(supabase: SupabaseClient): Promise<UserProbe> {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error && looksUnreachable(error)) return { user: null, reachable: false };
    return { user: data?.user ?? null, reachable: true };
  } catch (thrown) {
    // A thrown error here is a transport failure; an auth answer comes back in
    // `error`. Treat anything that escaped as unreachable rather than as a
    // signed-out visitor, which would send a real client to /login in a loop.
    if (looksUnreachable(thrown)) return { user: null, reachable: false };
    return { user: null, reachable: false };
  }
}

/**
 * The one sentence every surface uses when Supabase cannot be reached.
 *
 * It says whose fault it is and that nothing was lost, because the previous
 * wording ("check your connection") sent people to look at their own wifi for
 * a problem that was never theirs.
 */
export const UNAVAILABLE_MESSAGE =
  "Charge Index is temporarily unavailable. This is on our side, not yours — nothing you have logged is lost. Please try again in a few minutes.";
