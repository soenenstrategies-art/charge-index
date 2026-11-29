import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "@/components/brand/SiteHeader";

import { QuizClient } from "./quiz-client";

export const metadata: Metadata = {
  title: "How Charged Are You? · Charge Index™",
  description:
    "Not all hours are created equal: some are gold, some quietly slip away. In 60 seconds, see how you’re really using your energy and time.",
  // Jen's three-battery illustration, so a link posted on her site or shared
  // in a message previews as the quiz rather than as a bare URL. A static file
  // in metadata — this does not involve next/og or the image optimizer.
  openGraph: {
    title: "How Charged Are You?",
    description:
      "Not all hours are created equal. In 60 seconds, see how you’re really using your energy and time.",
    images: ["/quiz/all-three.webp"],
    type: "website",
  },
};

/**
 * The lead-in quiz, rebuilt from Jen's Opinion Stage version (2026-11-29).
 *
 * Public on purpose — it's the top of the funnel, so it sits in the proxy's
 * PUBLIC_PATHS and never asks who you are. It writes nothing: no database, no
 * email capture, no stored result. That is a deliberate v1 choice rather than
 * an omission. Capturing the result would mean a migration, and the lead is
 * captured properly anyway when someone takes the free Charge Index from the
 * result screen — which lands them in Jen's real roster instead of a
 * third-party tool's export.
 *
 * It also sits outside the (client) route group, so it gets no signed-in nav.
 */
export default function QuizPage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="aurora flex flex-1 flex-col text-white">
        <SiteHeader tone="light" />

        {/* The title block lives inside QuizClient, not here: it has to shrink
            once a result is showing, or on a phone the result and its buttons
            land below the fold. */}
        <QuizClient />

        <div className="spectrum-animated h-[4px]" />
      </section>

      <SiteFooter />
    </div>
  );
}
