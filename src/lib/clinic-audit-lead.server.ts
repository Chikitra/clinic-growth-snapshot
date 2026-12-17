import { AUDIT_QUESTIONS } from "./clinic-audit";
import { getTranslation } from "./clinic-audit-i18n";
import type { LeadInput } from "./clinic-audit-lead";
import { generatePersonalisedReport } from "./clinic-audit-report";
import {
  calculateAuditResults,
  getScoreInterpretation,
  type SectionScore,
} from "./clinic-audit-scoring";

/** The sheet is for the Chikitra team, so it is written in English whatever the visitor chose. */
const EN = getTranslation("en");

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_sheets/v4";
/** The owner's "Clinic Assesment" Google Sheet and the tab the details go to. */
const SPREADSHEET_ID = "1BfsjgCo45RmM3TbpYfi6_zOtcHHL_v6iqU81dz_-0Fg";
const SHEET_RANGE = "Sheet1!A:U";

/** Column headings, in the order appendLeadRow writes them. */
export const LEAD_SHEET_HEADERS: readonly string[] = [
  "Submitted at (IST)",
  "Name",
  "Phone number",
  "Clinic name",
  "Language",
  ...AUDIT_QUESTIONS.map((item, index) => `Q${index + 1}: ${EN.questions[item.id].topic}`),
  "Patient management & operations score",
  "Digital presence & growth score",
  "Strengths",
  "Top improvement opportunities",
  "Tracking gaps (D answers)",
  "Relevant Chikitra services",
];

const LANGUAGE_NAMES: Readonly<Record<LeadInput["language"], string>> = {
  en: "English",
  hi: "Hindi",
  bn: "Bengali",
  as: "Assamese",
};

function scoreCell(score: SectionScore): string {
  const label = getScoreInterpretation(score.percentage, score.section, "en");
  return score.score === null ? label : `${score.score}% – ${label}`;
}

/**
 * The visitor's ten answers and their report, rebuilt on the server from the
 * answers with the same scoring and report engines the page uses.
 */
export function buildResponseCells(lead: Pick<LeadInput, "answers" | "clinicName">): string[] {
  const results = calculateAuditResults(lead.answers);
  const report = generatePersonalisedReport(lead.answers, results, "en", null, lead.clinicName);
  const answerCells = AUDIT_QUESTIONS.map((item) => {
    const optionId = lead.answers[item.id];
    return optionId ? `${optionId} – ${EN.questions[item.id].options[optionId]}` : "";
  });
  return [
    ...answerCells,
    scoreCell(report.operational),
    scoreCell(report.digital),
    report.strengths
      .map((item) => `${item.topic} (${item.kind === "established" ? EN.report.ui.established : EN.report.ui.foundation})`)
      .join("\n"),
    report.allStrong
      ? EN.report.ui.allStrongTitle
      : report.opportunities
          .map((item) => `${item.rank}. ${item.title}${item.kind === "visibility" ? ` (${EN.report.ui.visibilityBadge})` : ""}`)
          .join("\n"),
    report.visibilityGaps.map((gap) => EN.questions[gap.questionId].gapLabel).join("\n"),
    report.recommendedServices.map((service) => service.name).join("\n"),
  ];
}

/** Adds one row to the sheet. Values are written as plain text, never as formulas. */
export async function appendLeadRow(lead: LeadInput, at: Date = new Date()): Promise<void> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const sheetsKey = process.env["GOOGLE_SHEETS_API_KEY"];
  if (!lovableKey || !sheetsKey) throw new Error("Google Sheets connection is not configured");

  const submittedAt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
    hour12: false,
  }).format(at);
  const row = [
    submittedAt,
    lead.name,
    `+91 ${lead.phone}`,
    lead.clinicName,
    LANGUAGE_NAMES[lead.language],
    ...buildResponseCells(lead),
  ];

  const response = await fetch(
    `${GATEWAY_URL}/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_RANGE}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": sheetsKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [row] }),
    },
  );
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Google Sheets request failed [${response.status}]: ${body}`);
  }
}
