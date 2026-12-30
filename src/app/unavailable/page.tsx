import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter, SiteHeader } from "@/components/brand/SiteHeader";

export const metadata: Metadata = {
  title: "Temporarily unavailable · Charge Index™",
  // Keep it out of search results: it is a transient state, not a page.
  robots: { index: false, follow: false },
};

/**
 * What a visitor sees when Supabase cannot be reached.
 *
 * The proxy rewrites to this instead of letting the request throw, so the
 * worst case is a page that explains itself rather than Next.js's bare error
 * screen. It touches no database, by design — this is the page that has to
 * work when nothing else does.
 *
 * It is in the proxy's PUBLIC_PATHS, or the rewrite would loop.
 */
export default function UnavailablePage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="aurora flex flex-1 flex-col text-white">
        <SiteHeader tone="light" />

        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-16 text-center sm:px-8">
          <p className="animate-rise text-[11px] font-extrabold tracking-[0.22em] text-gold-bright uppercase">
            Back shortly
          </p>
          <h1 className="animate-rise mt-4 font-serif text-[36px] leading-[1.05] font-semibold tracking-[-0.02em] [animation-delay:80ms] sm:text-[48px]">
            We&rsquo;re having a moment
          </h1>
          <p className="animate-rise mx-auto mt-6 max-w-lg text-[16px] leading-[1.7] text-white/80 [animation-delay:160ms]">
            Charge Index can&rsquo;t reach its database right now. <strong className="font-bold text-white">This is on
            our side, not yours</strong> — and nothing you have logged is lost.
          </p>
          <p className="animate-rise mx-auto mt-3 max-w-lg text-[15px] leading-[1.7] text-white/60 [animation-delay:200ms]">
            Try again in a few minutes. If you were part-way through a day&rsquo;s tracking, your earlier hours are
            safe and waiting.
          </p>

          <div className="animate-rise mt-9 flex flex-wrap justify-center gap-3 [animation-delay:260ms]">
            {/* A plain <a>, not <Link>, on purpose: <Link> does a client-side
                navigation that can be served from the router cache, and this
                page exists precisely because the server could not reach its
                database. "Try again" has to mean a genuinely fresh request. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="inline-flex min-h-13 items-center rounded-2xl bg-gold px-7 text-[15px] font-extrabold text-navy-deep shadow-[0_14px_40px_-12px_rgba(227,196,138,0.8)] transition hover:-translate-y-0.5 hover:bg-gold-bright"
            >
              Try again
            </a>
            <Link
              href="/quiz"
              className="inline-flex min-h-13 items-center rounded-2xl border-[1.5px] border-white/30 px-6 text-[14.5px] font-extrabold text-white transition hover:bg-white/10"
            >
              Take the quiz instead
            </Link>
          </div>

          <p className="animate-rise mt-7 text-[12.5px] text-white/45 [animation-delay:320ms]">
            Still stuck? Email{" "}
            <a href="mailto:soenenstrategies@gmail.com" className="underline hover:text-white/80">
              soenenstrategies@gmail.com
            </a>
          </p>
        </div>

        <div className="spectrum-animated h-[4px]" />
      </section>

      <SiteFooter />
    </div>
  );
}
