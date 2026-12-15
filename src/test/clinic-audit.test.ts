import { describe, expect, it } from "vitest";
import {
  AUDIT_QUESTIONS,
  canProceed,
  isAuditComplete,
  progressPercent,
  sanitizeAnswers,
  type OptionId,
} from "@/lib/clinic-audit";

function answersFor(count: number): Record<string, OptionId> {
  const answers: Record<string, OptionId> = {};
  for (const item of AUDIT_QUESTIONS.slice(0, count)) answers[item.id] = "B";
  return answers;
}

describe("clinic audit questionnaire", () => {
  it("has ten questions, each with options A to D", () => {
    expect(AUDIT_QUESTIONS).toHaveLength(10);
    for (const item of AUDIT_QUESTIONS) {
      expect(item.options.map((option) => option.id)).toEqual(["A", "B", "C", "D"]);
      expect(item.options.every((option) => option.text.length > 0)).toBe(true);
    }
    expect(new Set(AUDIT_QUESTIONS.map((item) => item.id)).size).toBe(10);
  });

  it("shows 10% on question 1, 20% on 2, 30% on 3 and 100% on 10", () => {
    expect(progressPercent(0, 10)).toBe(10);
    expect(progressPercent(1, 10)).toBe(20);
    expect(progressPercent(2, 10)).toBe(30);
    expect(progressPercent(9, 10)).toBe(100);
  });

  it("does not let the visitor proceed until the current question is answered", () => {
    const first = AUDIT_QUESTIONS[0];
    const second = AUDIT_QUESTIONS[1];
    expect(canProceed(first, {})).toBe(false);
    expect(canProceed(first, answersFor(1))).toBe(true);
    expect(canProceed(second, answersFor(1))).toBe(false);
  });

  it("is complete only when all ten questions are answered", () => {
    expect(isAuditComplete(answersFor(9))).toBe(false);
    expect(isAuditComplete(answersFor(10))).toBe(true);
  });

  it("drops stored answers that do not match a question and option", () => {
    const first = AUDIT_QUESTIONS[0]?.id ?? "";
    const second = AUDIT_QUESTIONS[1]?.id ?? "";
    expect(sanitizeAnswers({ [first]: "C", [second]: "Z", unknown: "A" })).toEqual({
      [first]: "C",
    });
    expect(sanitizeAnswers("nonsense")).toEqual({});
  });
});
