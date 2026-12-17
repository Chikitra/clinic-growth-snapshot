import { AUDIT_QUESTIONS } from "./clinic-audit";
import { getTranslation } from "./clinic-audit-i18n";
import { leadSignature, type LeadInput } from "./clinic-audit-lead";
import { generatePersonalisedReport } from "./clinic-audit-report";
import {
  calculateAuditResults,
  getScoreInterpretation,
  type SectionScore,
} from "./clinic-audit-scoring";

/** The email is for the Chikitra team, so it is written in English whatever the visitor chose. */
const EN = getTranslation("en");

const RESEND_URL = "https://api.resend.com/emails";
/** Used only where the key is a Lovable connection key (Lovable preview and hosting). */
const RESEND_GATEWAY_URL = "https://connector-gateway.lovable.dev/resend/emails";

const LANGUAGE_NAMES: Readonly<Record<LeadInput["language"], string>> = {
  en: "English",
  hi: "Hindi",
  bn: "Bengali",
  as: "Assamese",
};

export interface AuditEmail {
  subject: string;
  html: string;
  text: string;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** One line of text, safe for an email subject. */
function oneLine(value: string): string {
  return value.replace(/[\r\n\t]+/g, " ").trim();
}

function scoreText(score: SectionScore): string {
  const label = getScoreInterpretation(score.percentage, score.section, "en");
  return score.score === null ? label : `${score.score}% – ${label}`;
}

const H2 = 'style="margin:28px 0 10px;font-size:17px;color:#0B3A35;"';
const CELL = 'style="padding:8px 10px;border:1px solid #BDDBD4;vertical-align:top;font-size:14px;"';
const HEAD = 'style="padding:8px 10px;border:1px solid #BDDBD4;background:#ECF4F0;text-align:left;font-size:14px;width:34%;"';

/**
 * The email for one completed audit. Scores and the report are rebuilt here
 * from the answer ids with the same engines the results page uses, so nothing
 * the visitor's browser sends can change them.
 */
export function buildAuditEmail(lead: LeadInput, at: Date = new Date()): AuditEmail {
  const results = calculateAuditResults(lead.answers);
  const report = generatePersonalisedReport(lead.answers, results, "en", null, lead.clinicName);
  const submittedAt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
    hour12: false,
  }).format(at);

  const details: readonly (readonly [string, string])[] = [
    ["Name", lead.name],
    ["Phone number", `${lead.countryCode ?? "+91"} ${lead.phone}`],
    ["Clinic name", lead.clinicName],
    ["Audit language", LANGUAGE_NAMES[lead.language]],
    ["Submitted at (IST)", submittedAt],
  ];
  const scores: readonly (readonly [string, string])[] = [
    ["Patient management & operations", scoreText(report.operational)],
    ["Digital presence & growth", scoreText(report.digital)],
  ];
  const responses = AUDIT_QUESTIONS.map((item, index) => {
    const optionId = lead.answers[item.id];
    const wording = EN.questions[item.id];
    return {
      label: `Q${index + 1}. ${wording.topic}`,
      prompt: wording.prompt,
      answer: optionId ? `${optionId} – ${wording.options[optionId]}` : "",
    };
  });
  const gaps = report.visibilityGaps.map((gap) => EN.questions[gap.questionId].gapLabel);

  const rows = (items: readonly (readonly [string, string])[]) =>
    items.map(([label, value]) => `<tr><th ${HEAD}>${esc(label)}</th><td ${CELL}>${esc(value)}</td></tr>`).join("");
  const table = (body: string) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">${body}</table>`;
  const list = (items: readonly string[]) =>
    `<ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.6;">${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
  const para = (text: string) => `<p style="margin:6px 0;font-size:14px;line-height:1.6;">${text}</p>`;

  const opportunitiesHtml = report.allStrong
    ? para(esc(EN.report.ui.allStrongTitle))
    : report.opportunities
        .map(
          (item) => `
<div style="margin:0 0 14px;padding:14px 16px;border:1px solid #BDDBD4;border-radius:10px;">
  <p style="margin:0 0 6px;font-size:15px;font-weight:700;color:#0B3A35;">${item.rank}. ${esc(item.title)}</p>
  <p style="margin:0 0 8px;font-size:12px;color:#016361;">${esc(item.topic)} · ${esc(item.kind === "visibility" ? EN.report.ui.visibilityBadge : EN.report.ui.improvementBadge)}</p>
  ${para(`<strong>${esc(EN.report.ui.answerIndicates)}:</strong> ${esc(item.observation)}`)}
  ${para(`<strong>${esc(EN.report.ui.whyMatters)}:</strong> ${esc(item.whyItMatters)}`)}
  ${para(`<strong>Personalised recommendations:</strong>`)}
  <ol style="margin:0 0 8px;padding-left:20px;font-size:14px;line-height:1.6;">${item.betterProcess.map((step) => `<li>${esc(step)}</li>`).join("")}</ol>
  ${item.services.length > 0 ? para(`<strong>${esc(EN.report.ui.chikitraSolution)}:</strong> ${esc(item.services.map((service) => service.name).join(", "))}`) : ""}
</div>`,
        )
        .join("");

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#ECF4F0;font-family:Aptos,'Segoe UI',Calibri,Arial,sans-serif;color:#112C27;">
<div style="max-width:680px;margin:0 auto;padding:24px 12px;">
  <div style="background:#0B3A35;color:#D6EADB;padding:22px 24px;border-radius:14px 14px 0 0;">
    <p style="margin:0;font-size:12px;letter-spacing:1.5px;color:#5BB29D;">CHIKITRA · FREE CLINIC AUDIT</p>
    <h1 style="margin:8px 0 0;font-size:22px;color:#FFFFFF;">New clinic audit submission</h1>
    <p style="margin:6px 0 0;font-size:14px;">${esc(lead.clinicName)} · ${esc(submittedAt)} IST</p>
  </div>
  <div style="background:#FFFFFF;padding:8px 24px 28px;border-radius:0 0 14px 14px;">
    <h2 ${H2}>Clinic details</h2>
    ${table(rows(details))}
    <h2 ${H2}>Audit scores</h2>
    ${table(rows(scores))}
    <h2 ${H2}>Strengths</h2>
    ${
      report.strengths.length > 0
        ? list(
            report.strengths.map(
              (item) =>
                `${item.topic} (${item.kind === "established" ? EN.report.ui.established : EN.report.ui.foundation}): ${item.text}`,
            ),
          )
        : para(esc(EN.report.ui.noStrengths))
    }
    <h2 ${H2}>Identified weaknesses and personalised recommendations</h2>
    ${opportunitiesHtml}
    <h2 ${H2}>Tracking gaps (D answers)</h2>
    ${gaps.length > 0 ? list(gaps) : para("None.")}
    <h2 ${H2}>Relevant Chikitra services</h2>
    ${
      report.recommendedServices.length > 0
        ? list(report.recommendedServices.map((service) => `${service.name}: ${service.description}`))
        : para("None indicated by the answers.")
    }
    <h2 ${H2}>Questionnaire responses</h2>
    ${table(
      responses
        .map(
          (item) =>
            `<tr><th ${HEAD}>${esc(item.label)}<br><span style="font-weight:400;color:#4b6660;">${esc(item.prompt)}</span></th><td ${CELL}>${esc(item.answer)}</td></tr>`,
        )
        .join(""),
    )}
  </div>
</div>
</body>
</html>`;

  const text = [
    "New clinic audit submission",
    "",
    ...details.map(([label, value]) => `${label}: ${value}`),
    "",
    "AUDIT SCORES",
    ...scores.map(([label, value]) => `${label}: ${value}`),
    "",
    "STRENGTHS",
    ...(report.strengths.length > 0
      ? report.strengths.map((item) => `- ${item.topic}: ${item.text}`)
      : [EN.report.ui.noStrengths]),
    "",
    "IDENTIFIED WEAKNESSES AND PERSONALISED RECOMMENDATIONS",
    ...(report.allStrong
      ? [EN.report.ui.allStrongTitle]
      : report.opportunities.flatMap((item) => [
          `${item.rank}. ${item.title}${item.kind === "visibility" ? ` (${EN.report.ui.visibilityBadge})` : ""}`,
          `   ${item.observation}`,
          `   Why this matters: ${item.whyItMatters}`,
          ...item.betterProcess.map((step) => `   - ${step}`),
          ...(item.services.length > 0
            ? [`   Chikitra: ${item.services.map((service) => service.name).join(", ")}`]
            : []),
        ])),
    "",
    "TRACKING GAPS (D ANSWERS)",
    ...(gaps.length > 0 ? gaps.map((gap) => `- ${gap}`) : ["None."]),
    "",
    "QUESTIONNAIRE RESPONSES",
    ...responses.map((item) => `${item.label}: ${item.answer}`),
  ].join("\n");

  return {
    subject: oneLine(`New clinic audit: ${lead.clinicName} – ${lead.name}`),
    html,
    text,
  };
}

/** The same details and answers always give the same key, so Resend sends them only once per day. */
export async function auditIdempotencyKey(lead: LeadInput): Promise<string> {
  const signature = `${lead.language}|${leadSignature(lead, lead.answers)}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(signature));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `clinic-audit/${hex}`;
}

/**
 * Emails one completed audit through Resend. Resolves only when Resend has
 * accepted the email (a 2xx answer carrying its id); throws otherwise.
 */
export async function sendAuditEmail(lead: LeadInput, at: Date = new Date()): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"];
  const recipient = process.env["AUDIT_RECIPIENT_EMAIL"]?.trim();
  const from = process.env["AUDIT_FROM_EMAIL"]?.trim();
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");
  if (!recipient) throw new Error("AUDIT_RECIPIENT_EMAIL is not configured");
  if (!from) throw new Error("AUDIT_FROM_EMAIL is not configured");

  // A Resend key (re_...) calls Resend directly, as on Vercel. Any other value
  // is a Lovable connection key, which only works through the Lovable gateway.
  const direct = apiKey.startsWith("re_");
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!direct && !lovableKey) throw new Error("RESEND_API_KEY is not a Resend API key");
  const auth: Record<string, string> = direct
    ? { Authorization: `Bearer ${apiKey}` }
    : { Authorization: `Bearer ${lovableKey ?? ""}`, "X-Connection-Api-Key": apiKey };

  const email = buildAuditEmail(lead, at);
  const response = await fetch(direct ? RESEND_URL : RESEND_GATEWAY_URL, {
    method: "POST",
    headers: {
      ...auth,
      "Content-Type": "application/json",
      "Idempotency-Key": await auditIdempotencyKey(lead),
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      subject: email.subject,
      html: email.html,
      text: email.text,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend request failed [${response.status}]: ${body}`);
  }
  const result = (await response.json()) as Record<string, unknown>;
  if (typeof result["id"] !== "string" || !result["id"]) {
    throw new Error("Resend did not confirm that it accepted the email");
  }
}
