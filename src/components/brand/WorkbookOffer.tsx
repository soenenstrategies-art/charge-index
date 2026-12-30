/**
 * The Peak Plan Workbook — Jen's £/$27 product on Payhip.
 *
 * One component, two weights, because it appears in two places that want very
 * different volume:
 *
 *  - "primary" on the client's results screen, after they have actually
 *    tracked. The supporting line is "Turn your pattern into a plan", and that
 *    sentence is only true once a pattern exists. It is also, today, the only
 *    thing on that screen anyone can actually buy: the $49 plan waits on
 *    checkout and the $249 session waits on a booking link.
 *
 *  - "secondary" on the quiz result, where the clear ask is to start tracking.
 *    A quiz taker has a label, not a pattern, so this is deliberately quiet
 *    and worded for the person who will not commit to a week.
 *
 * Both open in a new tab with rel="noopener noreferrer". The noreferrer is not
 * decoration: the results screen's own URL is /track/<session uuid>/complete,
 * and without it that id would travel to Payhip in the Referer header. The
 * October security review made the same call for the outbound Calendly links.
 */

/** Jen's Payhip product. One line to change if the product moves. */
const WORKBOOK_URL = "https://payhip.com/b/K0UJe";

const CTA = "Get the Peak Plan Workbook ($27)";

export function WorkbookOffer({ variant }: { variant: "primary" | "secondary" }) {
  if (variant === "secondary") {
    return (
      <div className="mt-7 border-t border-line pt-6">
        <p className="text-[14px] leading-[1.6] text-body">
          Not ready to track a full week?{" "}
          <a
            href={WORKBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-extrabold text-navy underline decoration-gold decoration-2 underline-offset-4 hover:text-navy-light"
          >
            Start with the workbook
          </a>{" "}
          <span className="whitespace-nowrap text-muted">($27)</span>
        </p>
      </div>
    );
  }

  return (
    <section className="aurora animate-rise relative overflow-hidden rounded-[26px] p-7 text-white shadow-[0_30px_60px_-28px_rgba(19,36,73,0.75)] [animation-delay:160ms]">
      <div className="spectrum-animated absolute inset-x-0 top-0 h-1.5" />
      <div className="mb-3 text-[11px] font-extrabold tracking-[0.18em] text-gold-bright uppercase">
        Your next step
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-[24px] font-semibold">
          Peak Plan<sup className="text-[11px]">&trade;</sup> Workbook
        </h2>
        <div className="font-serif text-[28px] font-semibold text-gold-bright">$27</div>
      </div>
      <p className="mt-3 text-[15px] leading-[1.7] text-white/85">Turn your pattern into a plan.</p>
      <a
        href={WORKBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-12 items-center rounded-2xl bg-gold px-6 text-[14.5px] font-extrabold text-navy-deep transition hover:-translate-y-0.5 hover:bg-gold-bright"
      >
        {CTA}
      </a>
    </section>
  );
}
