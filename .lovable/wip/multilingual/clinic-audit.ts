/**
 * Clinic audit questionnaire: the language-neutral structure (question ids,
 * option ids, which score a question counts towards) and the rules that drive
 * it. All wording lives in the translation dictionary, src/lib/clinic-audit-i18n.
 */
export const OPTION_IDS = ["A", "B", "C", "D"] as const;
export type OptionId = (typeof OPTION_IDS)[number];

/** Which of the two independent scores a question counts towards. */
export type AuditSection = "operational" | "digital";

const QUESTION_LIST = [
  { id: "appointment-no-shows", section: "operational" },
  { id: "patient-follow-ups", section: "operational" },
  { id: "unconverted-enquiries", section: "operational" },
  { id: "patient-information", section: "operational" },
  { id: "reception-workload", section: "operational" },
  { id: "appointment-utilisation", section: "operational" },
  { id: "google-visibility", section: "digital" },
  { id: "whatsapp-phone-enquiries", section: "digital" },
  { id: "online-reviews", section: "digital" },
  { id: "digital-patient-acquisition", section: "digital" },
] as const satisfies readonly { id: string; section: AuditSection }[];

/** Stable question identifier; never translated and never shown to visitors. */
export type AuditQuestionId = (typeof QUESTION_LIST)[number]["id"];

export interface AuditQuestion {
  id: AuditQuestionId;
  section: AuditSection;
}

/** The questionnaire, in the order it is asked. */
export const AUDIT_QUESTIONS: readonly AuditQuestion[] = QUESTION_LIST;

/** Selected option id per question id; the same in every language. */
export type AuditAnswers = Readonly<Record<string, OptionId>>;

/** Question 1 of 10 is 10%, question 10 of 10 is 100%. */
export function progressPercent(questionIndex: number, total: number): number {
  if (total <= 0) return 0;
  const position = Math.min(Math.max(questionIndex + 1, 1), total);
  return Math.round((position / total) * 100);
}

/** A visitor may only move on once the current question has an answer. */
export function canProceed(questionItem: AuditQuestion | undefined, answers: AuditAnswers): boolean {
  return questionItem !== undefined && answers[questionItem.id] !== undefined;
}

export function isAuditComplete(
  answers: AuditAnswers,
  questions: readonly AuditQuestion[] = AUDIT_QUESTIONS,
): boolean {
  return questions.every((item) => answers[item.id] !== undefined);
}

/** Keeps only answers that match a known question and one of the option ids. */
export function sanitizeAnswers(
  raw: unknown,
  questions: readonly AuditQuestion[] = AUDIT_QUESTIONS,
): AuditAnswers {
  if (typeof raw !== "object" || raw === null) return {};
  const record = raw as Record<string, unknown>;
  const clean: Record<string, OptionId> = {};
  for (const item of questions) {
    const value = record[item.id];
    const match = OPTION_IDS.find((optionId) => optionId === value);
    if (match) clean[item.id] = match;
  }
  return clean;
}
