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

const DIRECT_SHEETS_URL = "https://sheets.googleapis.com/v4";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

interface ServiceAccountCredentials {
  clientEmail: string;
  privateKey: string;
}

/** Accepts the JSON key downloaded from Google Cloud, without logging its contents. */
function parseServiceAccount(raw: string): ServiceAccountCredentials {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON");
  }
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not a service-account key");
  }
  const record = parsed as Record<string, unknown>;
  const clientEmail = record["client_email"];
  const privateKey = record["private_key"];
  if (typeof clientEmail !== "string" || !clientEmail.includes("@") || typeof privateKey !== "string") {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON needs client_email and private_key");
  }
  return { clientEmail, privateKey };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function encodeJwtPart(value: Record<string, string | number>): string {
  return toBase64Url(new TextEncoder().encode(JSON.stringify(value)));
}

function privateKeyBytes(pem: string): Uint8Array<ArrayBuffer> {
  const base64 = pem
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s/g, "");
  const binary = atob(base64);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

/** Google service-account OAuth, implemented with Web Crypto on both Vercel and Workers. */
async function getServiceAccountToken(rawCredentials: string): Promise<string> {
  const credentials = parseServiceAccount(rawCredentials);
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = encodeJwtPart({ alg: "RS256", typ: "JWT" });
  const payload = encodeJwtPart({
    iss: credentials.clientEmail,
    scope: SHEETS_SCOPE,
    aud: GOOGLE_TOKEN_URL,
    iat: issuedAt,
    exp: issuedAt + 3600,
  });
  const unsignedAssertion = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    privateKeyBytes(credentials.privateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    Uint8Array.from(new TextEncoder().encode(unsignedAssertion)),
  );
  const assertion = `${unsignedAssertion}.${toBase64Url(new Uint8Array(signature))}`;

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Google access-token request failed [${response.status}]: ${body}`);
  }
  const result = (await response.json()) as Record<string, unknown>;
  const accessToken = result["access_token"];
  if (typeof accessToken !== "string" || !accessToken) {
    throw new Error("Google access-token response did not include an access token");
  }
  return accessToken;
}

async function checkAppendResponse(response: Response): Promise<void> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Google Sheets request failed [${response.status}]: ${body}`);
  }
}

async function appendWithServiceAccount(row: readonly string[], rawCredentials: string): Promise<void> {
  const accessToken = await getServiceAccountToken(rawCredentials);
  const response = await fetch(
    `${DIRECT_SHEETS_URL}/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_RANGE}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ values: [row] }),
    },
  );
  await checkAppendResponse(response);
}

async function appendWithLovableConnector(row: readonly string[]): Promise<void> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const sheetsKey = process.env["GOOGLE_SHEETS_API_KEY"];
  if (!lovableKey || !sheetsKey) {
    throw new Error("Neither the Google service account nor the Lovable Sheets connection is configured");
  }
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
  await checkAppendResponse(response);
}

/** Adds one row to the sheet. Values are written as plain text, never as formulas. */
export async function appendLeadRow(lead: LeadInput, at: Date = new Date()): Promise<void> {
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

  // Self-hosted deployments such as Vercel use their own Google credentials;
  // Lovable hosting keeps using the linked connector when no such key exists.
  const serviceAccount = process.env["GOOGLE_SERVICE_ACCOUNT_JSON"];
  if (serviceAccount) await appendWithServiceAccount(row, serviceAccount);
  else await appendWithLovableConnector(row);
}
