import type { LeadInput } from "./clinic-audit-lead";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_sheets/v4";
/** The owner's "Clinic Assesment" Google Sheet and the tab the details go to. */
const SPREADSHEET_ID = "1BfsjgCo45RmM3TbpYfi6_zOtcHHL_v6iqU81dz_-0Fg";
const SHEET_RANGE = "Sheet1!A:E";

export const LEAD_SHEET_HEADERS = [
  "Submitted at (IST)",
  "Name",
  "Phone number",
  "Clinic name",
  "Language",
] as const;

const LANGUAGE_NAMES: Readonly<Record<LeadInput["language"], string>> = {
  en: "English",
  hi: "Hindi",
  bn: "Bengali",
  as: "Assamese",
};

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
  const row = [submittedAt, lead.name, `+91 ${lead.phone}`, lead.clinicName, LANGUAGE_NAMES[lead.language]];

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
