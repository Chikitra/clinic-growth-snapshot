import { buildWhatsAppLink } from "./chikitra-contact";
import {
  AUDIT_QUESTIONS,
  type AuditAnswers,
  type AuditQuestionId,
  type AuditSection,
  type OptionId,
} from "./clinic-audit";
import { fill, getTranslation, type LanguageCode } from "./clinic-audit-i18n";
import type { AuditResults, SectionScore, VisibilityGap } from "./clinic-audit-scoring";

/**
 * Personalised clinic audit report. Everything is derived from the visitor's
 * own answers: strengths come only from A and B answers, opportunities only
 * from B, C and D answers, and nothing is added when the answers do not
 * support it. Scores are never calculated here; they come from the scoring
 * engine. Ranking and service mapping are language-neutral; the wording is
 * looked up in the translation dictionary.
 */

/** The only Chikitra services the report may recommend. */
export const CHIKITRA_SERVICE_IDS = [
  "whatsapp-automation",
  "patient-recall",
  "enquiry-management",
  "clinic-software",
  "reception-workflow",
  "google-profile",
  "reviews",
  "digital-marketing",
] as const;
export type ChikitraServiceId = (typeof CHIKITRA_SERVICE_IDS)[number];

/** Answers that can produce an improvement opportunity. */
export type OpportunityOption = Exclude<OptionId, "A">;
/** D is a visibility gap (limited tracking), never a confirmed process weakness. */
export type OpportunityKind = "process" | "visibility";
/** A is an established practice, B an existing foundation. */
export type StrengthKind = "established" | "foundation";

export const MAX_OPPORTUNITIES = 3;
export const MAX_STRENGTHS = 3;

/** Priority points per answer: C first, then B, then D; A is never an opportunity. */
export const OPPORTUNITY_PRIORITY: Readonly<Record<OptionId, number>> = { A: 0, B: 2, C: 3, D: 1 };

/**
 * Tie-break between equal priorities: patient follow-up and appointment
 * recovery, enquiry management, reception workload, patient information and
 * appointment organisation, Google visibility and digital acquisition, reviews.
 */
export const OPPORTUNITY_TIE_BREAK: readonly AuditQuestionId[] = [
  "appointment-no-shows",
  "patient-follow-ups",
  "unconverted-enquiries",
  "whatsapp-phone-enquiries",
  "reception-workload",
  "patient-information",
  "appointment-utilisation",
  "google-visibility",
  "digital-patient-acquisition",
  "online-reviews",
];

type ServiceMap = Readonly<
  Record<AuditQuestionId, Readonly<Record<OpportunityOption, readonly ChikitraServiceId[]>>>
>;

const SERVICE_MAP: ServiceMap = {
  "appointment-no-shows": {
    B: ["patient-recall", "whatsapp-automation"],
    C: ["patient-recall", "whatsapp-automation"],
    D: ["reception-workflow"],
  },
  "patient-follow-ups": {
    B: ["patient-recall", "whatsapp-automation"],
    C: ["patient-recall", "whatsapp-automation"],
    D: ["patient-recall"],
  },
  "unconverted-enquiries": {
    B: ["enquiry-management", "whatsapp-automation"],
    C: ["enquiry-management", "whatsapp-automation"],
    D: ["enquiry-management"],
  },
  "patient-information": {
    B: ["clinic-software"],
    C: ["clinic-software"],
    D: ["clinic-software"],
  },
  "reception-workload": {
    B: ["whatsapp-automation", "reception-workflow"],
    C: ["whatsapp-automation", "reception-workflow"],
    D: ["reception-workflow"],
  },
  "appointment-utilisation": {
    B: ["reception-workflow"],
    C: ["clinic-software", "reception-workflow"],
    D: ["reception-workflow"],
  },
  "google-visibility": {
    B: ["google-profile"],
    C: ["google-profile", "digital-marketing"],
    D: ["google-profile"],
  },
  "whatsapp-phone-enquiries": {
    B: ["whatsapp-automation", "enquiry-management"],
    C: ["whatsapp-automation", "enquiry-management"],
    D: ["enquiry-management"],
  },
  "online-reviews": {
    B: ["reviews"],
    C: ["reviews", "google-profile"],
    D: ["reviews"],
  },
  "digital-patient-acquisition": {
    B: ["digital-marketing"],
    C: ["digital-marketing"],
    D: ["digital-marketing"],
  },
};

export function isOpportunityOption(optionId: OptionId): optionId is OpportunityOption {
  return optionId !== "A";
}

export function opportunityKind(optionId: OpportunityOption): OpportunityKind {
  return optionId === "D" ? "visibility" : "process";
}

/** The Chikitra services relevant to one answer; none for an A answer. */
export function mapChikitraServices(
  questionId: AuditQuestionId,
  optionId: OptionId,
): readonly ChikitraServiceId[] {
  return isOpportunityOption(optionId) ? SERVICE_MAP[questionId][optionId] : [];
}

export interface RankedOpportunity {
  questionId: AuditQuestionId;
  questionNumber: number;
  section: AuditSection;
  optionId: OpportunityOption;
  priority: number;
  kind: OpportunityKind;
  services: readonly ChikitraServiceId[];
}

/** Every B, C and D answer as an opportunity, highest priority first. */
export function rankImprovementOpportunities(answers: AuditAnswers): RankedOpportunity[] {
  const found: RankedOpportunity[] = [];
  AUDIT_QUESTIONS.forEach((item, index) => {
    const optionId = answers[item.id];
    if (optionId === undefined || !isOpportunityOption(optionId)) return;
    found.push({
      questionId: item.id,
      questionNumber: index + 1,
      section: item.section,
      optionId,
      priority: OPPORTUNITY_PRIORITY[optionId],
      kind: opportunityKind(optionId),
      services: mapChikitraServices(item.id, optionId),
    });
  });
  return found.sort(
    (a, b) =>
      b.priority - a.priority ||
      OPPORTUNITY_TIE_BREAK.indexOf(a.questionId) - OPPORTUNITY_TIE_BREAK.indexOf(b.questionId),
  );
}

/** The top three opportunities, or fewer when the answers hold fewer. */
export function generateImprovementOpportunities(answers: AuditAnswers): RankedOpportunity[] {
  return rankImprovementOpportunities(answers).slice(0, MAX_OPPORTUNITIES);
}

export interface ClinicStrength {
  questionId: AuditQuestionId;
  questionNumber: number;
  section: AuditSection;
  optionId: "A" | "B";
  kind: StrengthKind;
}

/** Up to three strengths: A answers first, then B. C and D never count. */
export function generateClinicStrengths(answers: AuditAnswers): ClinicStrength[] {
  const established: ClinicStrength[] = [];
  const foundation: ClinicStrength[] = [];
  AUDIT_QUESTIONS.forEach((item, index) => {
    const optionId = answers[item.id];
    const base = { questionId: item.id, questionNumber: index + 1, section: item.section };
    if (optionId === "A") established.push({ ...base, optionId, kind: "established" });
    if (optionId === "B") foundation.push({ ...base, optionId, kind: "foundation" });
  });
  return [...established, ...foundation].slice(0, MAX_STRENGTHS);
}

/** Why an opportunity deserves attention; null for an A answer. */
export function generateWhyItMatters(
  questionId: AuditQuestionId,
  optionId: OptionId,
  language: LanguageCode,
): string | null {
  if (!isOpportunityOption(optionId)) return null;
  return getTranslation(language).report.questions[questionId].why[opportunityKind(optionId)];
}

/** Practical steps towards a better process; empty for an A answer. */
export function generateBetterProcess(
  questionId: AuditQuestionId,
  optionId: OptionId,
  language: LanguageCode,
): readonly string[] {
  if (!isOpportunityOption(optionId)) return [];
  return getTranslation(language).report.questions[questionId].steps[opportunityKind(optionId)];
}

export interface ReportService {
  id: ChikitraServiceId;
  name: string;
  description: string;
}

export interface ReportStrength extends ClinicStrength {
  topic: string;
  text: string;
}

export interface ReportOpportunity extends Omit<RankedOpportunity, "services"> {
  /** 1 is the highest priority. */
  rank: number;
  topic: string;
  title: string;
  observation: string;
  whyItMatters: string;
  betterProcess: readonly string[];
  services: readonly ReportService[];
}

export interface PersonalisedReport {
  language: LanguageCode;
  /** ISO date and time the audit was completed, when known. */
  completedAt: string | null;
  /** The clinic's name as the visitor gave it; null when not given. Never invented. */
  clinicName: string | null;
  answers: AuditAnswers;
  operational: SectionScore;
  digital: SectionScore;
  visibilityGaps: readonly VisibilityGap[];
  strengths: readonly ReportStrength[];
  opportunities: readonly ReportOpportunity[];
  /** True when no answer points to an opportunity (all A). */
  allStrong: boolean;
  /** Services relevant to the listed opportunities, without repeats. */
  recommendedServices: readonly ReportService[];
  whatsappMessage: string;
  whatsappUrl: string | null;
}

/** The whole report for one visitor, worded in their language. */
export function generatePersonalisedReport(
  answers: AuditAnswers,
  scores: AuditResults,
  language: LanguageCode,
  completedAt: string | null = null,
  clinicName: string | null = null,
): PersonalisedReport {
  const t = getTranslation(language);
  const service = (id: ChikitraServiceId): ReportService => ({ id, ...t.report.services[id] });

  const strengths = generateClinicStrengths(answers).map((item) => ({
    ...item,
    topic: t.questions[item.questionId].topic,
    text: t.report.questions[item.questionId].strengths[item.optionId],
  }));

  const opportunities = generateImprovementOpportunities(answers).map((item, index) => {
    const text = t.report.questions[item.questionId];
    return {
      ...item,
      rank: index + 1,
      topic: t.questions[item.questionId].topic,
      title: text.opportunities[item.optionId].title,
      observation: text.opportunities[item.optionId].observation,
      whyItMatters: text.why[item.kind],
      betterProcess: text.steps[item.kind],
      services: item.services.map(service),
    };
  });

  const serviceIds = new Set(opportunities.flatMap((item) => item.services.map((s) => s.id)));
  const allStrong = opportunities.length === 0;
  const clinic = clinicName?.trim() || null;
  const greeting = allStrong ? t.report.ui.whatsappMessageStrong : t.report.ui.whatsappMessage;
  const whatsappMessage = clinic
    ? `${greeting}\n${fill(t.report.ui.whatsappClinic, { clinic })}`
    : greeting;

  return {
    language,
    completedAt,
    clinicName: clinic,
    answers,
    operational: scores.operational,
    digital: scores.digital,
    visibilityGaps: scores.visibilityGaps,
    strengths,
    opportunities,
    allStrong,
    recommendedServices: CHIKITRA_SERVICE_IDS.filter((id) => serviceIds.has(id)).map(service),
    whatsappMessage,
    whatsappUrl: buildWhatsAppLink(whatsappMessage),
  };
}

const DATE_LOCALES: Readonly<Record<LanguageCode, string>> = {
  en: "en-IN",
  hi: "hi-IN",
  bn: "bn-IN",
  as: "as-IN",
};

/**
 * Completion date and time for display. The month is named in the visitor's
 * language where the device supports it, otherwise the date is numeric, so it
 * never falls back to English words.
 */
export function formatCompletionDate(iso: string | null, language: LanguageCode): string | null {
  if (iso === null) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const locale = DATE_LOCALES[language];
  const day =
    Intl.DateTimeFormat.supportedLocalesOf([locale]).length > 0
      ? new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { dateStyle: "long" }).format(date)
      : new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${day}, ${time}`;
}
