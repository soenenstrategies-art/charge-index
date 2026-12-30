"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { BookingLink } from "@/components/brand/BookingLink";
import { ChargeMeter } from "@/components/brand/ChargeMeter";
import { WorkbookOffer } from "@/components/brand/WorkbookOffer";
import { QUESTIONS, resultFor, scoreOf, splitEmphasis } from "@/lib/quiz";

/** How long a tapped answer stays lit before the next question slides in. */
const ADVANCE_MS = 260;

const UNANSWERED = -1;

/** Jen's copy carries `*emphasis*`; render it without dangerouslySetInnerHTML. */
function Copy({ text }: { text: string }) {
  return (
    <>
      {splitEmphasis(text).map((segment, i) =>
        segment.em ? (
          <em key={i} className="font-semibold text-navy italic">
            {segment.text}
          </em>
        ) : (
          <span key={i}>{segment.text}</span>
        ),
      )}
    </>
  );
}

/**
 * The picture beside an answer.
 *
 * Jen's originals aren't in the repo yet — the only copies so far were ~155px
 * editor thumbnails, too small to use — so `src` is null for now and this
 * draws a quiet brand tile instead. Swapping the real file in later is a
 * one-line change per answer in lib/quiz.ts; nothing here needs to move.
 */
function AnswerImage({ src, alt }: { src: string | null; alt: string }) {
  if (src) {
    return (
      // next/image is deliberately unused across this app, and starting here
      // would be a bad trade: it routes every picture through the image
      // optimizer, which is exactly where the critical advisory patched on
      // 2026-11-29 lived. These are small, fixed-size, first-party files that
      // gain little from optimization. Size them correctly on the way in.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    );
  }
  // Identical for every answer, on purpose. An earlier version tinted these by
  // charge level — green for the best answer, red for the worst — which quietly
  // told the taker which box to tick and would have skewed every result. Jen's
  // own photographs are neutral; the stand-in has to be too.
  return (
    <div
      aria-hidden
      className="flex h-full w-full items-center justify-center bg-cream"
    >
      <span className="h-5 w-5 rounded-full border-[1.5px] border-navy/15" />
    </div>
  );
}

/**
 * The page's own title block.
 *
 * It lives in here rather than in page.tsx so it can shrink once a result is
 * on screen. At full size on a phone it pushed the result name and both
 * buttons below the fold — and re-reading "in 60 seconds, see how you're
 * really using your energy" is pointless once you have.
 */
function Hero({ compact }: { compact: boolean }) {
  if (compact) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 pt-6 pb-5 text-center sm:px-8">
        <h1 className="font-serif text-[22px] leading-tight font-semibold text-white/70 sm:text-[26px]">
          How <span className="italic">charged</span> are you?
        </h1>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-8 pb-10 text-center sm:px-8 sm:pt-12">
      <p className="animate-rise text-[11px] font-extrabold tracking-[0.22em] text-gold-bright uppercase">
        60 seconds · no sign-up
      </p>
      <h1 className="animate-rise mt-4 font-serif text-[40px] leading-[1.0] font-semibold tracking-[-0.02em] [animation-delay:80ms] sm:text-[58px]">
        How <span className="spectrum-text italic">charged</span> are you?
      </h1>
      <p className="animate-rise mx-auto mt-5 max-w-xl text-[16px] leading-[1.7] text-white/75 [animation-delay:160ms]">
        Not all hours are created equal: some are gold, some quietly slip away.
        In 60 seconds, see how you&rsquo;re really using your energy and time.
      </p>
    </div>
  );
}

export function QuizClient() {
  const [choices, setChoices] = useState<number[]>(() =>
    QUESTIONS.map(() => UNANSWERED),
  );
  const [step, setStep] = useState(0);
  const [justPicked, setJustPicked] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const done = step >= QUESTIONS.length;

  // A pending advance must not fire after the component goes away, or after
  // the taker has already pressed Back.
  useEffect(() => () => clearTimeout(timer.current ?? undefined), []);

  // Move focus to the new question so a screen reader and a keyboard user
  // both land in the right place instead of at the top of the document.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const pick = useCallback(
    (answerIndex: number) => {
      if (timer.current) return; // one advance in flight at a time
      setChoices((prev) => {
        const next = [...prev];
        next[step] = answerIndex;
        return next;
      });
      setJustPicked(answerIndex);
      timer.current = setTimeout(() => {
        timer.current = null;
        setJustPicked(null);
        setStep((s) => s + 1);
      }, ADVANCE_MS);
    },
    [step],
  );

  const back = useCallback(() => {
    clearTimeout(timer.current ?? undefined);
    timer.current = null;
    setJustPicked(null);
    setStep((s) => Math.max(0, s - 1));
  }, []);

  const restart = useCallback(() => {
    clearTimeout(timer.current ?? undefined);
    timer.current = null;
    setJustPicked(null);
    setChoices(QUESTIONS.map(() => UNANSWERED));
    setStep(0);
  }, []);

  /* ── Result ──────────────────────────────────────────────────────────── */

  if (done) {
    const result = resultFor(scoreOf(choices));

    return (
      <>
        <Hero compact />
        <div className="animate-rise mx-auto w-full max-w-3xl px-5 pb-20 sm:px-8">
          <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.5)]">
            <div className="spectrum-animated h-[5px]" />

            <div className="p-7 sm:p-10">
              <p className="text-[11px] font-extrabold tracking-[0.22em] text-gold-deep uppercase">
                Your result
              </p>
              <h2 className="mt-3 font-serif text-[38px] leading-[1.05] font-semibold text-navy sm:text-[48px]">
                {result.name}
              </h2>

              {/* The illustration is its own rounded tile rather than sitting
                  inside a navy box. Gemini rendered these on #051635, deeper
                  than the brand's #132449, so blending one into a navy panel
                  would show a visible rectangle where the two navies meet. As
                  a distinct tile the difference reads as deliberate. Shown at
                  280px from a 444px source, so it holds up past 1.5x. */}
              {result.image ? (
                /* eslint-disable-next-line @next/next/no-img-element -- see AnswerImage */
                <img
                  src={result.image}
                  alt=""
                  width={444}
                  height={443}
                  className="mx-auto mt-8 block w-full max-w-[280px] rounded-3xl"
                />
              ) : (
                <div className="mt-8 overflow-hidden rounded-3xl bg-navy p-6 sm:p-8">
                  <ChargeMeter values={result.meter} height={150} gap={6} />
                </div>
              )}

              <div className="mt-8 space-y-4">
                {result.paragraphs.map((p, i) => (
                  <p key={i} className="text-[16px] leading-[1.7] text-body">
                    <Copy text={p} />
                  </p>
                ))}
              </div>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="inline-flex min-h-13 items-center rounded-2xl bg-gold px-7 text-[15px] font-extrabold text-navy-deep shadow-[0_14px_40px_-12px_rgba(227,196,138,0.8)] transition hover:-translate-y-0.5 hover:bg-gold-bright"
                >
                  Start the Charge Index™ — free
                </Link>
                <BookingLink className="inline-flex min-h-13 items-center rounded-2xl border-[1.5px] border-navy/20 px-6 text-[14.5px] font-extrabold text-navy transition hover:bg-navy/5">
                  Book a call with Jen
                </BookingLink>
              </div>

              <p className="mt-5 text-[12.5px] text-muted">
                Five to seven days of tracking · one tap an hour · no cost
              </p>

              {/* Deliberately quiet, and below the free ask. A quiz taker has a
                  label, not a pattern, so this is aimed at the person who will
                  not commit to a week rather than offered as an equal choice. */}
              <WorkbookOffer variant="secondary" />
            </div>
          </div>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={restart}
              className="min-h-11 px-4 text-[13px] font-bold text-white/70 underline transition hover:text-white"
            >
              Take it again
            </button>
          </div>
        </div>
      </>
    );
  }

  /* ── A question ──────────────────────────────────────────────────────── */

  const question = QUESTIONS[step];
  const chosen = choices[step];
  const progress = (step / QUESTIONS.length) * 100;

  return (
    <>
      {/* Full size on question 1, where it's the page's introduction; compact
          from question 2 on, so the whole card fits a phone without scrolling. */}
      <Hero compact={step > 0} />
      <div className="mx-auto w-full max-w-3xl px-5 pb-20 sm:px-8">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-baseline justify-between text-[11px] font-extrabold tracking-[0.18em] text-white/55 uppercase">
            <span>
              Question {step + 1} of {QUESTIONS.length}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="spectrum h-full rounded-full transition-[width] duration-300 ease-out"
              style={{ width: `${Math.max(progress, 3)}%` }}
            />
          </div>
        </div>

        <div
          key={step}
          className="animate-rise overflow-hidden rounded-[28px] bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.5)]"
        >
          <div className="p-7 sm:p-9">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="font-serif text-[26px] leading-[1.2] font-semibold text-navy outline-none sm:text-[32px]"
            >
              {question.prompt}
            </h2>

            <div className="mt-7 flex flex-col gap-3">
              {question.answers.map((answer, i) => {
                const isChosen = chosen === i || justPicked === i;
                return (
                  <button
                    key={answer.text}
                    type="button"
                    onClick={() => pick(i)}
                    aria-pressed={isChosen}
                    className={`card-lift flex items-stretch gap-4 overflow-hidden rounded-2xl border-[1.5px] text-left transition ${
                      isChosen
                        ? "border-gold bg-gold/10"
                        : "border-line bg-paper hover:border-navy/25"
                    }`}
                  >
                    {/* No picture, no column. An empty tile beside every
                        answer reads as a page that failed to load; a plain
                        text row reads as a page that was designed that way.
                        Setting `image` in lib/quiz.ts brings the column back
                        with no other change. */}
                    {answer.image ? (
                      <span className="w-[76px] shrink-0 overflow-hidden sm:w-[92px]">
                        <AnswerImage src={answer.image} alt="" />
                      </span>
                    ) : null}
                    <span
                      className={`min-w-0 flex-1 wrap-anywhere py-4 pr-4 text-[15.5px] leading-[1.5] font-semibold text-navy sm:text-[16.5px] ${
                        answer.image ? "" : "pl-4"
                      }`}
                    >
                      {answer.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="min-h-11 px-3 text-[13px] font-bold text-white/70 underline transition hover:text-white disabled:pointer-events-none disabled:opacity-0"
          >
            ← Back
          </button>
          <span className="text-[12.5px] text-white/45">About 60 seconds</span>
        </div>
      </div>
    </>
  );
}
