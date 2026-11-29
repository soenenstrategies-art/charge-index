import { describe, expect, it } from "vitest";

import {
  MAX_SCORE,
  MIN_SCORE,
  QUESTIONS,
  RESULTS,
  resultFor,
  scoreOf,
  splitEmphasis,
} from "./quiz";

/** Pick the same answer position on every question. 0 best, 2 worst. */
const all = (position: number) => QUESTIONS.map(() => position);

describe("questions", () => {
  it("has eight questions, each with three answers", () => {
    expect(QUESTIONS).toHaveLength(8);
    for (const q of QUESTIONS) expect(q.answers).toHaveLength(3);
  });

  it("orders every answer set best to worst", () => {
    // The scoring depends entirely on this. If a question is ever added with
    // its answers the other way round, the quiz silently rewards the worst
    // behaviour — which is the likeliest explanation for the original.
    for (const q of QUESTIONS) {
      expect(q.answers.map((a) => a.points)).toEqual([3, 2, 1]);
    }
  });

  it("gives every question a unique id", () => {
    const ids = QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("scoreOf", () => {
  it("scores a perfect run at the maximum", () => {
    expect(scoreOf(all(0))).toBe(MAX_SCORE);
    expect(MAX_SCORE).toBe(24);
  });

  it("scores the worst run at the minimum", () => {
    expect(scoreOf(all(2))).toBe(MIN_SCORE);
    expect(MIN_SCORE).toBe(8);
  });

  it("puts all-middle answers exactly halfway up the scale", () => {
    // The reason 5/2/1 was rejected: it drops this to a quarter of the way up.
    const middle = scoreOf(all(1));
    expect(middle).toBe(16);
    expect(middle).toBe((MIN_SCORE + MAX_SCORE) / 2);
  });

  it("ignores unanswered questions", () => {
    expect(scoreOf([])).toBe(0);
    expect(scoreOf([0])).toBe(3);
    expect(scoreOf([0, -1, 2])).toBe(4);
  });

  it("adds one mixed run correctly", () => {
    // four best, two middle, two worst = 12 + 4 + 2
    const choices = [0, 0, 0, 0, 1, 1, 2, 2];
    expect(scoreOf(choices)).toBe(18);
  });
});

describe("result bands", () => {
  it("covers 8 to 24 with no gap and no overlap", () => {
    // The original quiz had 14-20 and 20-24 both claiming 20, so a score of
    // exactly 20 got whichever band happened to be checked first.
    const sorted = [...RESULTS].sort((a, b) => a.min - b.min);
    expect(sorted[0].min).toBe(MIN_SCORE);
    expect(sorted[sorted.length - 1].max).toBe(MAX_SCORE);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].min).toBe(sorted[i - 1].max + 1);
    }
  });

  it("returns exactly one result for every reachable score", () => {
    for (let s = MIN_SCORE; s <= MAX_SCORE; s++) {
      const matches = RESULTS.filter((r) => s >= r.min && s <= r.max);
      expect(matches, `score ${s}`).toHaveLength(1);
    }
  });

  it("maps the three extremes to the right results", () => {
    expect(resultFor(scoreOf(all(0))).id).toBe("fully-charged");
    expect(resultFor(scoreOf(all(1))).id).toBe("power-saving");
    expect(resultFor(scoreOf(all(2))).id).toBe("running-on-empty");
  });

  it("makes the top result reachable without a perfect run", () => {
    // 19 is the cut. Six best and two worst = 18 + 2.
    expect(resultFor(20).id).toBe("fully-charged");
    expect(resultFor(19).id).toBe("fully-charged");
    expect(resultFor(18).id).toBe("power-saving");
  });

  it("clamps a score outside the scale instead of rendering nothing", () => {
    expect(resultFor(0).id).toBe("running-on-empty");
    expect(resultFor(999).id).toBe("fully-charged");
  });
});

describe("splitEmphasis", () => {
  it("leaves plain text alone", () => {
    expect(splitEmphasis("no markers here")).toEqual([{ text: "no markers here", em: false }]);
  });

  it("pulls an emphasised run out of the middle", () => {
    expect(splitEmphasis("it's a *data* problem")).toEqual([
      { text: "it's a ", em: false },
      { text: "data", em: true },
      { text: " problem", em: false },
    ]);
  });

  it("handles emphasis at the very start and end", () => {
    expect(splitEmphasis("*all of it*")).toEqual([{ text: "all of it", em: true }]);
  });

  it("handles two emphasised runs", () => {
    expect(splitEmphasis("a *b* c *d* e")).toEqual([
      { text: "a ", em: false },
      { text: "b", em: true },
      { text: " c ", em: false },
      { text: "d", em: true },
      { text: " e", em: false },
    ]);
  });

  it("treats an unclosed marker as a literal asterisk", () => {
    // Otherwise a stray * in Jen's copy swallows the rest of the paragraph.
    expect(splitEmphasis("5 * 3 hours")).toEqual([{ text: "5 * 3 hours", em: false }]);
  });

  it("round-trips every result paragraph without losing characters", () => {
    for (const result of RESULTS) {
      for (const p of result.paragraphs) {
        const joined = splitEmphasis(p)
          .map((s) => s.text)
          .join("");
        expect(joined).toBe(p.replace(/\*/g, ""));
      }
    }
  });
});
