/**
 * "How Charged Are You?" — the lead-in quiz.
 *
 * Rebuilt from Jen's Opinion Stage quiz (page f98f2d37), 2026-11-29. The
 * questions, answers and result copy are hers; what changed is the scoring,
 * and why is worth recording because it was not the obvious fault.
 *
 * SCORING. Every question offers three answers in the same order — best,
 * middle, worst — so they score 3 / 2 / 1 and a taker lands between 8 and 24.
 * Jen asked whether 5 / 2 / 1 would "create more of a gap". Modelled over all
 * 3^8 answer patterns it does almost nothing: the band cuts re-normalise any
 * weighting away, so 3/2/1 and 5/2/1 sort people into near-identical groups
 * (8/85/7 versus 15/79/6). Worse, 5/2/1 puts "middle on everything" only a
 * quarter of the way up the scale instead of halfway, which drags an honest
 * average answerer toward the worst result for no reason.
 *
 * The real problem was the cuts. Eight questions summed together pile up in
 * the middle, so Jen's original bands (0-13 / 14-20 / 20-24) put ~85% of
 * people in Power-Saving Mode — the quiz effectively had one result. Moving
 * the cuts to 14 / 18 spreads it to roughly 18 / 66 / 16, which is the point
 * of asking eight questions at all.
 *
 * The original bands also overlapped: 14-20 and 20-24 both claimed 20.
 */

export type Answer = {
  text: string;
  /** 3 best, 1 worst. Answers are always listed best-first. */
  points: 3 | 2 | 1;
  /**
   * File in /public/quiz/answers/, or null for no picture.
   *
   * Jen's photographs, split out of the labelled PDF she sent on 2026-11-30 —
   * eight strips, one per question, three photos each, top to bottom matching
   * the answer order below. They are ~150x156, which is right for a tile shown
   * at 76px on a phone and 92px on a desktop, and no larger: there is no image
   * optimizer in front of them, so what ships is what loads.
   *
   * Null is still handled. The UI drops the whole column rather than drawing an
   * empty box, because an empty box reads as a page that failed to load.
   */
  image: string | null;
};

export type Question = {
  id: string;
  prompt: string;
  /** Exactly three, ordered best to worst. */
  answers: [Answer, Answer, Answer];
};

export type QuizResult = {
  id: string;
  name: string;
  /** Inclusive. */
  min: number;
  max: number;
  /** Jen's copy. `*…*` marks emphasis; see splitEmphasis(). */
  paragraphs: string[];
  image: string | null;
  /**
   * Fallback for `image`: bar values for the ChargeMeter, shaped like the
   * result. Jen's battery illustrations arrived on 2026-11-29 so nothing uses
   * this now, but it stays as the answer to "what renders if an image is
   * missing" — a hole where a picture goes is the worse failure.
   */
  meter: number[];
};

/* ── Questions ──────────────────────────────────────────────────────────── */

/** Jen's order, confirmed from the Opinion Stage question list 2026-11-29. */
export const QUESTIONS: Question[] = [
  {
    id: "big-project",
    prompt: "A big project lands on your desk. You…",
    answers: [
      { text: "Break it into steps and calendar them right away.", points: 3, image: "/quiz/answers/big-project-1.webp" },
      { text: "Make a rough plan, then figure it out as you go.", points: 2, image: "/quiz/answers/big-project-2.webp" },
      { text: "Sit on it, then sprint at the last minute.", points: 1, image: "/quiz/answers/big-project-3.webp" },
    ],
  },
  {
    id: "end-of-day",
    prompt: "Most days end with you feeling…",
    answers: [
      { text: "On top of it — I did what I set out to do.", points: 3, image: "/quiz/answers/end-of-day-1.webp" },
      { text: "Busy, but unsure what actually moved forward.", points: 2, image: "/quiz/answers/end-of-day-2.webp" },
      { text: "Wondering where the day went.", points: 1, image: "/quiz/answers/end-of-day-3.webp" },
    ],
  },
  {
    id: "distraction",
    prompt: "Social media and rabbit holes during work hours?",
    answers: [
      { text: "Rarely — they have their time and place.", points: 3, image: "/quiz/answers/distraction-1.webp" },
      { text: "Now and then — I catch myself and refocus.", points: 2, image: "/quiz/answers/distraction-2.webp" },
      { text: "Constantly — and poof, there goes an hour.", points: 1, image: "/quiz/answers/distraction-3.webp" },
    ],
  },
  {
    id: "lists",
    prompt: "To-do lists?",
    answers: [
      { text: "Love them — checking things off is the best.", points: 3, image: "/quiz/answers/lists-1.webp" },
      { text: "I keep one, but don’t always follow it.", points: 2, image: "/quiz/answers/lists-2.webp" },
      { text: "Nope — I keep it all in my head.", points: 1, image: "/quiz/answers/lists-3.webp" },
    ],
  },
  {
    id: "priorities",
    prompt: "You decide what to do first by…",
    answers: [
      { text: "Deadline and importance, on purpose.", points: 3, image: "/quiz/answers/priorities-1.webp" },
      { text: "Whatever’s loudest or most urgent that day.", points: 2, image: "/quiz/answers/priorities-2.webp" },
      { text: "Whatever I feel like at the moment.", points: 1, image: "/quiz/answers/priorities-3.webp" },
    ],
  },
  {
    id: "mid-task",
    prompt: "Mid-task, you tend to…",
    answers: [
      { text: "Stay locked in until it’s done.", points: 3, image: "/quiz/answers/mid-task-1.webp" },
      { text: "Drift a little, but pull yourself back.", points: 2, image: "/quiz/answers/mid-task-2.webp" },
      { text: "Bounce between different tasks and half-finished things.", points: 1, image: "/quiz/answers/mid-task-3.webp" },
    ],
  },
  {
    id: "weekly-goals",
    prompt: "Weekly goals?",
    answers: [
      { text: "Yes — I set them and usually achieve them.", points: 3, image: "/quiz/answers/weekly-goals-1.webp" },
      { text: "I set them, but they don’t all get done.", points: 2, image: "/quiz/answers/weekly-goals-2.webp" },
      { text: "Not really — I just see how the week unfolds.", points: 1, image: "/quiz/answers/weekly-goals-3.webp" },
    ],
  },
  {
    id: "workspace",
    prompt: "Your workspace is…",
    answers: [
      { text: "Organized and conducive to focus.", points: 3, image: "/quiz/answers/workspace-1.webp" },
      { text: "Fine — a little cluttered but workable.", points: 2, image: "/quiz/answers/workspace-2.webp" },
      { text: "Chaotic, honestly a little distracting.", points: 1, image: "/quiz/answers/workspace-3.webp" },
    ],
  },
];

export const MIN_SCORE = QUESTIONS.length; // every answer worth 1
export const MAX_SCORE = QUESTIONS.length * 3;

/* ── Results ────────────────────────────────────────────────────────────── */

/**
 * Jen's copy, with two deliberate edits:
 *
 *  - The score range is gone from the headings ("Fully Charged - score 20-24").
 *    Showing a taker the machinery deflates the result.
 *  - "Fully Charged" was a stack of short broken lines while the other two
 *    were paragraphs, so the three didn't read as siblings. Same words,
 *    regrouped.
 *
 * Bands are contiguous and cover 8-24 with no gap and no overlap; the tests
 * assert that, because the original quiz's bands overlapped at 20.
 */
export const RESULTS: QuizResult[] = [
  {
    id: "running-on-empty",
    name: "Running on Empty",
    min: 8,
    max: 14,
    paragraphs: [
      "Time keeps slipping away — but here’s the reframe: that’s not a discipline problem; it’s a *data* problem. You’ve just never seen your own pattern.",
      "The free Charge Index™ shows you *exactly where your energy leaks and when you perform best*, so you can finally work with your energy instead of against it. Begin now to gain up to 5–10 hours a week.",
    ],
    image: "/quiz/running-on-empty.webp",
    meter: [18, 25, 22, 38, 30, 24, 40, 28, 22, 18, 30, 24, 20, 16, 22],
  },
  {
    id: "power-saving",
    name: "Power-Saving Mode",
    min: 15,
    max: 18,
    paragraphs: [
      "You’re capable and busy — but running your day on default settings. You push hard, just not always at the right time of day, so good effort quietly leaks away.",
      "Small shifts here are worth hours. The free Charge Index™ maps *where your energy leaks and when you actually peak*, so your calendar starts working for you. Start today to gain 3–6 hours a week.",
    ],
    image: "/quiz/power-saving.webp",
    meter: [35, 48, 62, 70, 58, 50, 44, 55, 68, 52, 40, 46, 58, 44, 34],
  },
  {
    id: "fully-charged",
    name: "Fully Charged",
    min: 19,
    max: 24,
    paragraphs: [
      "You’re already operating at a high level. You plan. You prioritize. You get results.",
      "But here’s what most high performers still miss: even the best leak 2–3 hours every week on low-value work. That’s over 100 hours a year you’re leaving on the table.",
      "The free Charge Index™ shows you exactly where those hours are hiding — so you can buy them back and put them into the work that actually moves the needle.",
    ],
    image: "/quiz/fully-charged.webp",
    meter: [52, 70, 88, 100, 96, 84, 70, 62, 72, 86, 94, 80, 66, 54, 44],
  },
];

/* ── Scoring ────────────────────────────────────────────────────────────── */

/**
 * Total for a set of choices, where choices[i] is the index of the answer
 * picked for QUESTIONS[i]. Unanswered questions (-1 or undefined) score
 * nothing, so a partial total is still meaningful for a progress readout.
 */
export function scoreOf(choices: readonly number[]): number {
  return QUESTIONS.reduce((total, question, i) => {
    const answer = question.answers[choices[i]];
    return total + (answer ? answer.points : 0);
  }, 0);
}

/**
 * The band a score falls in. Clamped rather than returning null: a score
 * outside 8-24 can only come from a bug, and a quiz that renders nothing is
 * worse than one that rounds to the nearest honest answer.
 */
export function resultFor(score: number): QuizResult {
  const found = RESULTS.find((r) => score >= r.min && score <= r.max);
  if (found) return found;
  return score < RESULTS[0].min ? RESULTS[0] : RESULTS[RESULTS.length - 1];
}

/* ── Copy helpers ───────────────────────────────────────────────────────── */

export type Segment = { text: string; em: boolean };

/**
 * Splits `*emphasised*` runs out of a paragraph so the renderer can wrap them
 * in <em> without dangerouslySetInnerHTML — which the security review of
 * 2026-10-07 confirmed appears nowhere in this app, and shouldn't start here.
 *
 * An unclosed `*` is treated as a literal asterisk rather than swallowing the
 * rest of the paragraph.
 */
export function splitEmphasis(paragraph: string): Segment[] {
  const segments: Segment[] = [];
  let rest = paragraph;

  while (rest.length > 0) {
    const open = rest.indexOf("*");
    if (open === -1) break;
    const close = rest.indexOf("*", open + 1);
    if (close === -1) break;

    if (open > 0) segments.push({ text: rest.slice(0, open), em: false });
    segments.push({ text: rest.slice(open + 1, close), em: true });
    rest = rest.slice(close + 1);
  }

  if (rest.length > 0) segments.push({ text: rest, em: false });
  return segments;
}
