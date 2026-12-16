import type { AuditQuestionId, AuditSection, OptionId } from "../clinic-audit";
import type { ScoreBand } from "../clinic-audit-scoring";

export const LANGUAGE_CODES = ["en", "hi", "bn", "as"] as const;
export type LanguageCode = (typeof LANGUAGE_CODES)[number];

/** Everything shown for one question, including its results content. */
export interface QuestionText {
  topic: string;
  prompt: string;
  options: Readonly<Record<OptionId, string>>;
  /** Label listed under the tracking areas when the answer is D. */
  gapLabel: string;
  /** Observation shown on the results screen for each answer. */
  insights: Readonly<Record<OptionId, string>>;
}

type BandText = Readonly<Record<AuditSection, Readonly<Record<ScoreBand, string>>>>;

/**
 * One language's complete wording. Text in braces, such as {current}, is
 * replaced with a value by fill().
 */
export interface AuditTranslation {
  /** The language's own name, in its own script. */
  languageName: string;
  ui: {
    headerBadge: string;
    languageLabel: string;
    chooseLanguageTitle: string;
    chooseLanguageText: string;
    continue: string;
    selectLanguageHint: string;
    /** {current}, {total} */
    questionOf: string;
    progressNote: string;
    progressLabel: string;
    selectAnswerHint: string;
    previous: string;
    next: string;
    completeAudit: string;
    loading: string;
  };
  questions: Readonly<Record<AuditQuestionId, QuestionText>>;
  results: {
    auditComplete: string;
    title: string;
    intro: string;
    sections: Readonly<Record<AuditSection, string>>;
    interpretations: BandText;
    descriptions: BandText;
    insufficientCoverage: string;
    noScoreDescription: string;
    noScoreShown: string;
    disclaimer: string;
    preliminaryTitle: string;
    /** {assessed}, {total} */
    preliminaryText: string;
    noCoverageNote: string;
    /** {obtained}, {max} */
    statsPoints: string;
    /** {assessed}, {total} */
    statsAssessed: string;
    /** {count}; used when the count is exactly 1 */
    statsGapsOne: string;
    /** {count} */
    statsGapsOther: string;
    trackingTitle: string;
    trackingText: string;
    trackingNote: string;
    insightsTitle: string;
    insightsIntro: string;
    notScored: string;
    /** {option} */
    youAnswered: string;
    reviewAnswers: string;
    continueToReport: string;
    notFinishedTitle: string;
    notFinishedText: string;
    goToQuestionnaire: string;
    reportTitle: string;
    reportText: string;
    backToResults: string;
  };
}
