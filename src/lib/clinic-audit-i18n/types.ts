import type { AuditQuestionId, AuditSection, OptionId } from "../clinic-audit";
import type {
  ChikitraServiceId,
  OpportunityKind,
  OpportunityOption,
} from "../clinic-audit-report";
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

/** One question's wording for the personalised report. */
export interface QuestionReportText {
  /** Positive observation: A is an established practice, B a foundation. */
  strengths: Readonly<Record<"A" | "B", string>>;
  opportunities: Readonly<Record<OpportunityOption, { title: string; observation: string }>>;
  /** Why it matters: for a process answer (B, C) and for a visibility gap (D). */
  why: Readonly<Record<OpportunityKind, string>>;
  /** Better-process steps, in order. */
  steps: Readonly<Record<OpportunityKind, readonly string[]>>;
}

/** One language's wording for the personalised report. */
export interface ReportTranslation {
  ui: {
    /** {date} */
    completedOn: string;
    consultationLabel: string;
    calendarButton: string;
    chatButton: string;
    strengthsTitle: string;
    strengthsText: string;
    established: string;
    foundation: string;
    noStrengths: string;
    /** Used when three opportunities are shown. */
    opportunitiesTitleTop: string;
    /** Used when fewer than three are shown. */
    opportunitiesTitle: string;
    opportunitiesText: string;
    /** {number} */
    priority: string;
    improvementBadge: string;
    visibilityBadge: string;
    visibilityNote: string;
    answerIndicates: string;
    whyMatters: string;
    betterProcess: string;
    chikitraSolution: string;
    allStrongTitle: string;
    allStrongText: string;
    keepImprovingTitle: string;
    keepImproving: readonly string[];
    helpTitle: string;
    helpText: string;
    helpNote: string;
    helpNone: string;
    ctaTitle: string;
    ctaTitleStrong: string;
    ctaText: string;
    ctaButton: string;
    ctaNote: string;
    whatsappMessage: string;
    whatsappMessageStrong: string;
    /** {clinic}; added to the WhatsApp message when the clinic name is known */
    whatsappClinic: string;
  };
  services: Readonly<Record<ChikitraServiceId, { name: string; description: string }>>;
  questions: Readonly<Record<AuditQuestionId, QuestionReportText>>;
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
  /** The screen after the last question that asks who the visitor is. */
  details: {
    title: string;
    text: string;
    nameLabel: string;
    phoneLabel: string;
    countryCodeLabel: string;
    countryCodeError: string;
    clinicLabel: string;
    nameError: string;
    phoneError: string;
    phoneHint: string;
    clinicError: string;
    saving: string;
    saveError: string;
    note: string;
    back: string;
  };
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
    notFinishedTitle: string;
    notFinishedText: string;
    goToQuestionnaire: string;
  };
  report: ReportTranslation;
}
