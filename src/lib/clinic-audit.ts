/**
 * Clinic audit questionnaire: the question/answer data model and the rules
 * that drive it. Edit AUDIT_QUESTIONS to change the questionnaire; the screens
 * render whatever is listed here.
 */
export const OPTION_IDS = ["A", "B", "C", "D"] as const;
export type OptionId = (typeof OPTION_IDS)[number];

export interface AuditOption {
  id: OptionId;
  text: string;
}

/** Which of the two independent scores a question counts towards. */
export type AuditSection = "operational" | "digital";

export interface AuditQuestion {
  id: string;
  section: AuditSection;
  topic: string;
  prompt: string;
  options: readonly AuditOption[];
}

/** Selected option per question id. */
export type AuditAnswers = Readonly<Record<string, OptionId>>;

function question(
  section: AuditSection,
  id: string,
  topic: string,
  prompt: string,
  texts: readonly [string, string, string, string],
): AuditQuestion {
  return {
    id,
    section,
    topic,
    prompt,
    options: OPTION_IDS.map((optionId, index) => ({ id: optionId, text: texts[index] ?? "" })),
  };
}

export const AUDIT_QUESTIONS: readonly AuditQuestion[] = [
  question(
    "operational",
    "appointment-no-shows",
    "Appointment no-shows",
    "When a patient books an appointment but does not turn up, what usually happens?",
    [
      "Our staff contact the patient, understand the reason and try to reschedule.",
      "We sometimes contact them, but there is no consistent follow-up process.",
      "We generally wait for the patient to contact us again.",
      "We don't have a clear record of how many booked patients fail to return.",
    ],
  ),
  question(
    "operational",
    "patient-follow-ups",
    "Patient follow-ups",
    "When a doctor recommends a follow-up visit, how does the clinic ensure the patient returns?",
    [
      "We record the recommended date and remind patients when their follow-up is due.",
      "The date is mentioned on the prescription, but reminders depend on the patient.",
      "We rely almost entirely on patients remembering to come back.",
      "We cannot easily identify which patients have missed their recommended follow-ups.",
    ],
  ),
  question(
    "operational",
    "unconverted-enquiries",
    "Unconverted enquiries",
    "Someone enquires about an appointment or treatment but doesn't book immediately. What happens next?",
    [
      "We record the enquiry and follow up if the person doesn't confirm.",
      "We respond to the initial enquiry, but follow-up depends on staff availability.",
      "We generally wait for the person to contact us again.",
      "We don't maintain a record of enquiries that never become appointments.",
    ],
  ),
  question(
    "operational",
    "patient-information",
    "Patient information",
    "When an existing patient visits again, how easily can your staff access their previous visit information?",
    [
      "Patient history and relevant information are readily available in one organised system.",
      "Some information is digital, but staff still need to check registers or files.",
      "Staff often search through registers, paper files or old WhatsApp conversations.",
      "Retrieving previous patient information is frequently difficult or inconsistent.",
    ],
  ),
  question(
    "operational",
    "reception-workload",
    "Reception workload",
    "How much of your reception team's working day goes into appointment calls, reminders and repetitive patient coordination?",
    [
      "Routine communication is organised or automated, leaving staff time for other responsibilities.",
      "Staff handle these tasks manually, but the workload is manageable.",
      "A significant part of the day goes into calls, messages and repeated coordination.",
      "We haven't assessed how much staff time these activities consume.",
    ],
  ),
  question(
    "operational",
    "appointment-utilisation",
    "Appointment utilisation",
    "How does your clinic manage appointment availability, cancellations and vacant slots?",
    [
      "We maintain an organised appointment schedule and try to fill cancelled or vacant slots.",
      "We maintain a schedule, but vacant slots are not always actively recovered.",
      "Most scheduling is handled through calls, messages or registers, with limited tracking.",
      "We don't have a clear picture of appointment utilisation or missed booking opportunities.",
    ],
  ),
  question(
    "digital",
    "google-visibility",
    "Google visibility",
    "Imagine someone searches Google for your clinic's speciality in your local area. How likely are they to find useful, up-to-date information about your clinic?",
    [
      "Our Google profile is maintained with accurate services, timings, contact details and recent patient reviews.",
      "Our clinic is listed, but the information or reviews are not regularly updated.",
      "Our online listing has limited information, making it harder for new patients to assess the clinic.",
      "We haven't recently checked what a potential patient sees when searching for us.",
    ],
  ),
  question(
    "digital",
    "whatsapp-phone-enquiries",
    "WhatsApp and phone enquiries",
    "When a patient contacts your clinic through WhatsApp or phone during busy hours, what usually happens?",
    [
      "Enquiries are handled through an organised process, with timely responses and appointment confirmation.",
      "Staff respond when available, but delays can happen during busy periods.",
      "Calls or messages are sometimes missed, forgotten or answered much later.",
      "We don't have a reliable way to identify missed calls or unanswered enquiries.",
    ],
  ),
  question(
    "digital",
    "online-reviews",
    "Online reviews",
    "How does your clinic encourage satisfied patients to share their experience online?",
    [
      "We have a consistent process for inviting voluntary patient feedback and reviews.",
      "Staff occasionally request reviews, but there is no regular process.",
      "We depend on patients to leave reviews on their own.",
      "We rarely monitor or manage our online reviews.",
    ],
  ),
  question(
    "digital",
    "digital-patient-acquisition",
    "Digital patient acquisition",
    "How does your clinic currently attract patients beyond existing referrals and walk-ins?",
    [
      "We have a planned approach to online visibility and digital promotion, and review how it performs.",
      "We occasionally post on social media or promote the clinic, but without a consistent plan.",
      "Most new patients come through word-of-mouth, with little active digital promotion.",
      "We haven't identified which online channels could help bring new patients to the clinic.",
    ],
  ),
];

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

/** Keeps only answers that match a known question and one of its options. */
export function sanitizeAnswers(
  raw: unknown,
  questions: readonly AuditQuestion[] = AUDIT_QUESTIONS,
): AuditAnswers {
  if (typeof raw !== "object" || raw === null) return {};
  const record = raw as Record<string, unknown>;
  const clean: Record<string, OptionId> = {};
  for (const item of questions) {
    const value = record[item.id];
    const match = item.options.find((option) => option.id === value);
    if (match) clean[item.id] = match.id;
  }
  return clean;
}
