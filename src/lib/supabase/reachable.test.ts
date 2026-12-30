import { describe, expect, it } from "vitest";

import { probeUser, UNAVAILABLE_MESSAGE } from "./reachable";

/** The smallest thing that looks like a Supabase client to probeUser. */
type Answer = { data: { user: unknown } | null; error: unknown };
const client = (answer: Answer | (() => never)) =>
  ({
    auth: {
      getUser: async () => (typeof answer === "function" ? answer() : answer),
    },
  }) as never;

const SIGNED_IN = { id: "u1", email: "jen@example.com" };

describe("probeUser", () => {
  it("reports a signed-in user as reachable", async () => {
    const r = await probeUser(client({ data: { user: SIGNED_IN }, error: null }));
    expect(r).toEqual({ user: SIGNED_IN, reachable: true });
  });

  it("treats a signed-out visitor as reachable, not as an outage", async () => {
    // The whole point. Supabase answered; the answer is "nobody". Getting this
    // wrong would show "we're having a moment" to every signed-out person and
    // lock them out of a perfectly healthy app.
    const r = await probeUser(
      client({
        data: { user: null },
        error: { name: "AuthSessionMissingError", status: 400, message: "Auth session missing!" },
      }),
    );
    expect(r).toEqual({ user: null, reachable: true });
  });

  it("treats a bad JWT as reachable", async () => {
    const r = await probeUser(
      client({ data: { user: null }, error: { name: "AuthApiError", status: 401, message: "invalid claim" } }),
    );
    expect(r.reachable).toBe(true);
  });

  it.each([
    ["Supabase's own retryable wrapper", { name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" }],
    ["a raw node fetch failure", { name: "TypeError", message: "fetch failed" }],
    ["Safari's wording", { name: "TypeError", message: "Load failed" }],
    ["DNS gone", { name: "Error", message: "getaddrinfo ENOTFOUND db.example.supabase.co" }],
    ["connection refused", { name: "Error", message: "connect ECONNREFUSED 127.0.0.1:443" }],
    ["a 503 from the gateway", { name: "AuthApiError", status: 503, message: "Service Unavailable" }],
    ["a 500", { name: "AuthApiError", status: 500, message: "Internal Server Error" }],
  ])("reports %s as unreachable", async (_label, error) => {
    const r = await probeUser(client({ data: { user: null }, error }));
    expect(r).toEqual({ user: null, reachable: false });
  });

  it("reports a thrown transport error as unreachable instead of crashing", async () => {
    // This is the case that took the whole site down: nothing caught it, and
    // the proxy runs on every request.
    const r = await probeUser(
      client(() => {
        throw new TypeError("fetch failed");
      }),
    );
    expect(r).toEqual({ user: null, reachable: false });
  });

  it("survives a malformed answer rather than throwing", async () => {
    const r = await probeUser(client({ data: null, error: null }));
    expect(r).toEqual({ user: null, reachable: true });
  });
});

describe("UNAVAILABLE_MESSAGE", () => {
  it("does not blame the reader's connection", () => {
    // The old wording was "Check your connection", which sent people to look
    // at their own wifi for a problem that was never theirs.
    expect(UNAVAILABLE_MESSAGE).not.toMatch(/check your connection/i);
    expect(UNAVAILABLE_MESSAGE).toMatch(/our side/i);
    expect(UNAVAILABLE_MESSAGE).toMatch(/lost|safe/i);
  });
});
