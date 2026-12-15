import { describe, expect, it } from "vitest";
import { AUDIT_QUESTIONS, OPTION_IDS, type OptionId } from "@/lib/clinic-audit";
import { QUESTION_INSIGHTS } from "@/lib/clinic-audit-insights";
import {
  calculateAuditResults,
  calculateDigitalScore,
  calculateOperationalScore,
  calculateVisibilityGaps,
  generateAnswerInsights,
  getScoreInterpretation,
} from "@/lib/clinic-audit-scoring";

/** Answers for questions 1..n in order, e.g. "ABCADB" for questions 1–6. */
function answers(letters: string): Record<string, OptionId> {
  const result: Record<string, OptionId> = {};
  [...letters].forEach((letter, index) => {
    const item = AUDIT_QUESTIONS[index];
    const optionId = OPTION_IDS.find((id) => id === letter);
    if (item && optionId) result[item.id] = optionId;
  });
  return result;
}

describe("clinic audit scoring", () => {
  it("scores all A answers as 100% for both scores", () => {
    const results = calculateAuditResults(answers("AAAAAAAAAA"));
    expect(results.operational).toMatchObject({ percentage: 100, pointsObtained: 18, maximumPoints: 18 });
    expect(results.digital).toMatchObject({ percentage: 100, pointsObtained: 12, maximumPoints: 12 });
  });

  it("scores all B answers as 66.67% for both scores", () => {
    const results = calculateAuditResults(answers("BBBBBBBBBB"));
    expect(results.operational.percentage).toBe(66.67);
    expect(results.digital.percentage).toBe(66.67);
  });

  it("scores all C answers as 33.33% for both scores, with minimum points 6 and 4", () => {
    const results = calculateAuditResults(answers("CCCCCCCCCC"));
    expect(results.operational).toMatchObject({ percentage: 33.33, pointsObtained: 6 });
    expect(results.digital).toMatchObject({ percentage: 33.33, pointsObtained: 4 });
  });

  it("shows no percentage and insufficient coverage when every answer is D", () => {
    const results = calculateAuditResults(answers("DDDDDDDDDD"));
    for (const score of [results.operational, results.digital]) {
      expect(score.score).toBeNull();
      expect(score.percentage).toBeNull();
      expect(score.coverage).toBe("none");
      expect(score.interpretation).toBe("Insufficient assessment coverage");
      expect(score.maximumPoints).toBe(0);
    }
    expect(results.operational.visibilityGaps).toBe(6);
    expect(results.digital.visibilityGaps).toBe(4);
    expect(results.visibilityGaps).toHaveLength(10);
  });

  it("leaves D answers out of the denominator: A, B, C, A, D, B is 11 / 15 = 73.3%", () => {
    const score = calculateOperationalScore(answers("ABCADB"));
    expect(score).toMatchObject({
      pointsObtained: 11,
      maximumPoints: 15,
      percentage: 73.33,
      score: 73,
      questionsAssessed: 5,
      visibilityGaps: 1,
      answerCounts: { A: 2, B: 2, C: 1, D: 1 },
      interpretation: "Generally organised, with opportunities to improve",
    });
  });

  it("recalculates when an earlier answer is changed", () => {
    expect(calculateOperationalScore(answers("ABCADB")).percentage).toBe(73.33);
    expect(calculateOperationalScore(answers("CBCADB")).percentage).toBe(60);
  });

  it("uses only questions 1–6 for the operational score and 7–10 for the digital score", () => {
    const base = calculateAuditResults(answers("AAAAAACCCC"));
    expect(base.operational.percentage).toBe(100);
    expect(base.digital.percentage).toBe(33.33);

    const digitalChanged = calculateAuditResults(answers("AAAAAABBBB"));
    expect(digitalChanged.operational).toEqual(base.operational);
    expect(digitalChanged.digital.percentage).toBe(66.67);

    const operationalChanged = calculateAuditResults(answers("CCCCCCCCCC"));
    expect(operationalChanged.digital).toEqual(base.digital);
    expect(operationalChanged.operational.percentage).toBe(33.33);
  });

  it("handles missing answers without producing NaN", () => {
    const empty = calculateAuditResults({});
    expect(empty.isComplete).toBe(false);
    expect(empty.operational.percentage).toBeNull();
    expect(empty.digital.percentage).toBeNull();
    expect(empty.insights).toEqual([]);

    const partial = calculateOperationalScore(answers("AB"));
    expect(partial).toMatchObject({ percentage: 83.33, questionsAssessed: 2, visibilityGaps: 0 });
  });

  it("labels a score based on few scorable answers as limited coverage", () => {
    expect(calculateOperationalScore(answers("ADDDDD")).coverage).toBe("limited");
    expect(calculateOperationalScore(answers("AADDDD")).coverage).toBe("limited");
    expect(calculateOperationalScore(answers("AAADDD")).coverage).toBe("partial");
    expect(calculateOperationalScore(answers("AAAAAA")).coverage).toBe("full");
    expect(calculateDigitalScore(answers("AAAAAAADDD")).coverage).toBe("limited");
  });

  it("maps percentages to the interpretation bands", () => {
    expect(getScoreInterpretation(100)).toBe("Strongly established processes");
    expect(getScoreInterpretation(85)).toBe("Strongly established processes");
    expect(getScoreInterpretation(84)).toBe("Generally organised, with opportunities to improve");
    expect(getScoreInterpretation(70)).toBe("Generally organised, with opportunities to improve");
    expect(getScoreInterpretation(69)).toBe("Several processes may benefit from improvement");
    expect(getScoreInterpretation(50)).toBe("Several processes may benefit from improvement");
    expect(getScoreInterpretation(49)).toBe(
      "Significant opportunities to review and strengthen processes",
    );
    expect(getScoreInterpretation(null)).toBe("Insufficient assessment coverage");
  });

  it("lists a tracking area for every D answer and only for D answers", () => {
    const gaps = calculateVisibilityGaps(answers("DABCABADAA"));
    expect(gaps.map((gap) => gap.label)).toEqual([
      "Appointment no-show tracking",
      "Missed enquiry tracking",
    ]);
  });

  it("has an observation for every option of every question and returns the one selected", () => {
    for (const item of AUDIT_QUESTIONS) {
      const content = QUESTION_INSIGHTS[item.id];
      expect(content?.gapLabel.length).toBeGreaterThan(0);
      for (const optionId of OPTION_IDS) {
        expect(content?.insights[optionId].length).toBeGreaterThan(40);
      }
    }
    const insights = generateAnswerInsights(answers("ACCBCDCBAD"));
    expect(insights).toHaveLength(10);
    expect(insights[1]?.text).toBe(QUESTION_INSIGHTS["patient-follow-ups"]?.insights.C);
    expect(insights[5]?.isVisibilityGap).toBe(true);
    expect(insights[0]?.isVisibilityGap).toBe(false);
  });
});
