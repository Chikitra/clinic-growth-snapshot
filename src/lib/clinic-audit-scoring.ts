import {
  AUDIT_QUESTIONS,
  isAuditComplete,
  OPTION_IDS,
  type AuditAnswers,
  type AuditQuestion,
  type AuditSection,
  type OptionId,
} from "./clinic-audit";
import { QUESTION_INSIGHTS } from "./clinic-audit-insights";

/**
 * Clinic audit scoring engine. Two independent, indicative self-assessment
 * scores are calculated from the answers; they are never combined.
 * D is not scored: it is a visibility gap and is left out of the denominator.
 */
export const OPTION_POINTS: Readonly<Record<OptionId, number | null>> = {
  A: 3,
  B: 2,
  C: 1,
  D: null,
};
export const MAX_POINTS_PER_QUESTION = 3;

export const SECTION_TITLES: Readonly<Record<AuditSection, string>> = {
  operational: "Patient Management & Operational Efficiency",
  digital: "Digital Presence & Growth Readiness",
};

export type ScoreBand = "strong" | "good" | "fair" | "review";
/** none: nothing scorable; limited: fewer than half of the section's questions scored. */
export type AssessmentCoverage = "full" | "partial" | "limited" | "none";

export const INSUFFICIENT_COVERAGE_LABEL = "Insufficient assessment coverage";

const INTERPRETATIONS: Readonly<Record<AuditSection, Readonly<Record<ScoreBand, string>>>> = {
  operational: {
    strong: "Strongly established processes",
    good: "Generally organised, with opportunities to improve",
    fair: "Several processes may benefit from improvement",
    review: "Significant opportunities to review and strengthen processes",
  },
  digital: {
    strong: "Strongly established digital presence",
    good: "Generally well organised online, with opportunities to improve",
    fair: "Several opportunities to strengthen your digital presence",
    review: "Significant opportunities to review and strengthen your digital presence",
  },
};

const DESCRIPTIONS: Readonly<Record<AuditSection, Readonly<Record<ScoreBand, string>>>> = {
  operational: {
    strong:
      "Your answers suggest consistent processes for appointments, follow-ups and patient coordination.",
    good: "Your answers suggest sound day-to-day processes, with a few areas worth reviewing.",
    fair: "Your answers point to several patient management processes that could benefit from better systems.",
    review:
      "Your answers point to a number of patient management processes worth reviewing and strengthening.",
  },
  digital: {
    strong:
      "Your answers suggest your clinic is easy to find online and engages consistently with patients.",
    good: "Your answers suggest a reasonable online presence, with a few areas worth reviewing.",
    fair: "Your answers point to several opportunities to strengthen how patients find and reach your clinic.",
    review:
      "Your answers point to a number of opportunities to strengthen patient engagement and online visibility.",
  },
};

export function getScoreBand(percentage: number): ScoreBand {
  const rounded = Math.round(percentage);
  if (rounded >= 85) return "strong";
  if (rounded >= 70) return "good";
  if (rounded >= 50) return "fair";
  return "review";
}

/** Interpretation label for a percentage; null means nothing could be scored. */
export function getScoreInterpretation(
  percentage: number | null,
  section: AuditSection = "operational",
): string {
  if (percentage === null || !Number.isFinite(percentage)) return INSUFFICIENT_COVERAGE_LABEL;
  return INTERPRETATIONS[section][getScoreBand(percentage)];
}

export type AnswerCounts = Readonly<Record<OptionId, number>>;

export interface SectionScore {
  section: AuditSection;
  title: string;
  /** Whole-number percentage for display, or null when nothing is scorable. */
  score: number | null;
  /** Percentage to two decimals, or null when nothing is scorable. */
  percentage: number | null;
  pointsObtained: number;
  maximumPoints: number;
  questionsInSection: number;
  questionsAnswered: number;
  /** Questions answered A, B or C. */
  questionsAssessed: number;
  /** Questions answered D. */
  visibilityGaps: number;
  answerCounts: AnswerCounts;
  coverage: AssessmentCoverage;
  band: ScoreBand | null;
  interpretation: string;
  description: string;
}

export interface VisibilityGap {
  questionId: string;
  questionNumber: number;
  section: AuditSection;
  topic: string;
  label: string;
}

export interface AnswerInsight {
  questionId: string;
  questionNumber: number;
  section: AuditSection;
  topic: string;
  optionId: OptionId;
  isVisibilityGap: boolean;
  text: string;
}

export interface AuditResults {
  isComplete: boolean;
  operational: SectionScore;
  digital: SectionScore;
  answerCounts: AnswerCounts;
  visibilityGaps: readonly VisibilityGap[];
  insights: readonly AnswerInsight[];
}

function countAnswers(
  answers: AuditAnswers,
  questions: readonly AuditQuestion[],
): Record<OptionId, number> {
  const counts: Record<OptionId, number> = { A: 0, B: 0, C: 0, D: 0 };
  for (const item of questions) {
    const answer = answers[item.id];
    if (answer !== undefined && OPTION_IDS.includes(answer)) counts[answer] += 1;
  }
  return counts;
}

export function calculateSectionScore(
  section: AuditSection,
  answers: AuditAnswers,
  questions: readonly AuditQuestion[] = AUDIT_QUESTIONS,
): SectionScore {
  const sectionQuestions = questions.filter((item) => item.section === section);
  const answerCounts = countAnswers(answers, sectionQuestions);

  let pointsObtained = 0;
  let questionsAssessed = 0;
  for (const optionId of OPTION_IDS) {
    const points = OPTION_POINTS[optionId];
    if (points === null) continue;
    pointsObtained += points * answerCounts[optionId];
    questionsAssessed += answerCounts[optionId];
  }

  const maximumPoints = questionsAssessed * MAX_POINTS_PER_QUESTION;
  const percentage =
    maximumPoints > 0 ? Math.round((pointsObtained / maximumPoints) * 10000) / 100 : null;
  const band = percentage === null ? null : getScoreBand(percentage);

  let coverage: AssessmentCoverage;
  if (questionsAssessed === 0) coverage = "none";
  else if (questionsAssessed * 2 < sectionQuestions.length) coverage = "limited";
  else if (questionsAssessed < sectionQuestions.length) coverage = "partial";
  else coverage = "full";

  return {
    section,
    title: SECTION_TITLES[section],
    score: percentage === null ? null : Math.round(percentage),
    percentage,
    pointsObtained,
    maximumPoints,
    questionsInSection: sectionQuestions.length,
    questionsAnswered: questionsAssessed + answerCounts.D,
    questionsAssessed,
    visibilityGaps: answerCounts.D,
    answerCounts,
    coverage,
    band,
    interpretation: getScoreInterpretation(percentage, section),
    description:
      band === null
        ? "None of your answers in this area could be scored, so no percentage is shown."
        : DESCRIPTIONS[section][band],
  };
}

/** Questions 1–6. */
export function calculateOperationalScore(answers: AuditAnswers): SectionScore {
  return calculateSectionScore("operational", answers);
}

/** Questions 7–10. */
export function calculateDigitalScore(answers: AuditAnswers): SectionScore {
  return calculateSectionScore("digital", answers);
}

export function calculateVisibilityGaps(
  answers: AuditAnswers,
  questions: readonly AuditQuestion[] = AUDIT_QUESTIONS,
): VisibilityGap[] {
  const gaps: VisibilityGap[] = [];
  questions.forEach((item, index) => {
    if (answers[item.id] !== "D") return;
    gaps.push({
      questionId: item.id,
      questionNumber: index + 1,
      section: item.section,
      topic: item.topic,
      label: QUESTION_INSIGHTS[item.id]?.gapLabel ?? item.topic,
    });
  });
  return gaps;
}

export function generateAnswerInsights(
  answers: AuditAnswers,
  questions: readonly AuditQuestion[] = AUDIT_QUESTIONS,
): AnswerInsight[] {
  const insights: AnswerInsight[] = [];
  questions.forEach((item, index) => {
    const optionId = answers[item.id];
    if (optionId === undefined) return;
    const text = QUESTION_INSIGHTS[item.id]?.insights[optionId];
    if (!text) return;
    insights.push({
      questionId: item.id,
      questionNumber: index + 1,
      section: item.section,
      topic: item.topic,
      optionId,
      isVisibilityGap: OPTION_POINTS[optionId] === null,
      text,
    });
  });
  return insights;
}

/** The structured results object the report stage builds on. */
export function calculateAuditResults(answers: AuditAnswers): AuditResults {
  return {
    isComplete: isAuditComplete(answers),
    operational: calculateOperationalScore(answers),
    digital: calculateDigitalScore(answers),
    answerCounts: countAnswers(answers, AUDIT_QUESTIONS),
    visibilityGaps: calculateVisibilityGaps(answers),
    insights: generateAnswerInsights(answers),
  };
}
