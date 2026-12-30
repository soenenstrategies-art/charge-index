import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

import type { Database } from "@/lib/database.types";
import { probeUser } from "@/lib/supabase/reachable";

/**
 * Routes a signed-out visitor may reach. Everything else redirects to /login.
 * /api/cron is machine-to-machine: it has no session and authenticates with
 * its own secret instead (see src/app/api/cron/reminders/route.ts).
 */
// /join is public so an invited person meets a "join your team" page that
// sends them to SIGN UP, rather than the proxy's generic login redirect.
// /forgot-password is public for the obvious reason — someone locked out has
// no session to prove anything with. /reset-password deliberately is NOT:
// it needs the session the emailed link establishes, and that session is
// what proves the person owns the mailbox.
// "/quiz" is the lead-in quiz: top of the funnel, so it must answer to someone
// who has never signed up. It reads and writes nothing.
// "/unavailable" is where this proxy rewrites when Supabase cannot be reached;
// it must be public or that rewrite loops.
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/auth",
  "/api/cron",
  "/join",
  "/forgot-password",
  "/quiz",
  "/unavailable",
];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`)),
  );
}

/**
 * Refreshes the Supabase auth cookie on every request and gates private
 * routes. Auth checks still happen in each page/action — this is the
 * optimistic layer, not the boundary.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Must be getUser(), not getSession() — getUser revalidates the token
  // against Supabase instead of trusting the cookie.
  //
  // probeUser rather than a bare getUser(): this runs on EVERY request, so an
  // unreachable Supabase used to throw here and take the entire site down,
  // landing page and quiz included. See src/lib/supabase/reachable.ts.
  const { user, reachable } = await probeUser(supabase);

  if (!reachable) {
    // Can't tell who this is, so private pages stay shut — but say so honestly
    // instead of bouncing to /login, which would also be broken and would read
    // as "your password is wrong" rather than "we are down".
    //
    // Public pages are let through: the landing page and the quiz handle a
    // missing user on their own, and the quiz needs no database at all. A
    // rewrite, not a redirect, so the URL is unchanged and a refresh retries
    // the page the visitor actually asked for.
    if (isPublic(request.nextUrl.pathname)) return response;
    const url = request.nextUrl.clone();
    url.pathname = "/unavailable";
    url.search = "";
    return NextResponse.rewrite(url, { status: 503 });
  }

  if (!user && !isPublic(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return response;
}
