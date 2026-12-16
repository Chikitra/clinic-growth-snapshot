import {
  AUDIT_QUESTIONS,
  isAuditComplete,
  OPTION_IDS,
  type AuditAnswers,
  type AuditQuestion,
  type AuditQuestionId,
  type AuditSection,
  type OptionId,
} from "./clinic-audit";
import { getTranslation, type LanguageCode } from "./clinic-audit-i18n";

/**
 * Clinic audit scoring engine. Two independent, indicative self-assessment
 * scores are calculated from the answers; they are never combined.
 * D is not scored: it is a visibility gap and is left out of the denominator.
 * Results are language-neutral (ids, numbers, bands); their wording is looked
 * up in the translation dictionary, so every language gets the same scores.
 */
export const OPTION_POINTS: Readonly<Record<OptionId, number | null>> = {
  A: 3,
  B: 2,
  C: 1,
  D: null,
};
export const MAX_POINTS_PER_QUESTION = 3;

export type ScoreBand = "strong" | "good" | "fair" | "review";
/** none: nothing scorable; limited: fewer than half of the section's questions scored. */
export type AssessmentCoverage = "full" | "partial" | "limited" | "none";

export function getScoreBand(percentage: number): ScoreBand {
  const rounded = Math.round(percentage);
  if (rounded >= 85) return "strong";
  if (rounded >= 70) return "good";
  if (rounded >= 50) return "fair";
  return "review";
}

/**
 * Interpretation label for a percentage in the given language; null means
 * nothing could be scored. The band is the same in every language.
 */
export function getScoreInterpretation(
  percentage: number | null,
  section: AuditSection = "operational",
  language: LanguageCode = "en",
): string {
  const { results } = getTranslation(language);
  if (percentage === null || !Number.isFinite(percentage)) return results.insufficientCoverage;
  return results.interpretations[section][getScoreBand(percentage)];
}

export type AnswerCounts = Readonly<Record<OptionId, number>>;

export interface SectionScore {
  section: AuditSection;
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
}

/** Wording for a gap or an insight comes from the translation of its questionId. */
export interface VisibilityGap {
  questionId: AuditQuestionId;
  questionNumber: number;
  section: AuditSection;
}

export interface AnswerInsight {
  questionId: AuditQuestionId;
  questionNumber: number;
  section: AuditSection;
  optionId: OptionId;
  isVisibilityGap: boolean;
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
    insights.push({
      questionId: item.id,
      questionNumber: index + 1,
      section: item.section,
      optionId,
      isVisibilityGap: OPTION_POINTS[optionId] === null,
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
