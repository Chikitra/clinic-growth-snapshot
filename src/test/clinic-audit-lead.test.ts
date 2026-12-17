import { describe, expect, it, vi } from "vitest";
import { AUDIT_QUESTIONS, type OptionId } from "@/lib/clinic-audit";
import { getTranslation } from "@/lib/clinic-audit-i18n";
import { leadSchema, leadSignature, normalisePhone, validateContact } from "@/lib/clinic-audit-lead";
import { appendLeadRow, buildResponseCells, LEAD_SHEET_HEADERS } from "@/lib/clinic-audit-lead.server";
import { generatePersonalisedReport } from "@/lib/clinic-audit-report";
import { calculateAuditResults } from "@/lib/clinic-audit-scoring";
import { parseStoredAudit } from "@/lib/clinic-audit-store";

describe("clinic audit details", () => {
  it("needs a name, a phone number and a clinic name", () => {
    expect(validateContact({ name: " ", phone: "", clinicName: "" })).toEqual({
      ok: false,
      invalid: ["name", "phone", "clinicName"],
    });
    expect(validateContact({ name: " Asha  Roy ", phone: "92422 62240", clinicName: " City Clinic " })).toEqual({
      ok: true,
      contact: { name: "Asha Roy", phone: "9242262240", clinicName: "City Clinic" },
    });
  });

  it("accepts a ten-digit Indian mobile number, with or without +91 or a leading 0", () => {
    expect(normalisePhone("9242262240")).toBe("9242262240");
    expect(normalisePhone("+91 92422-62240")).toBe("9242262240");
    expect(normalisePhone("09242262240")).toBe("9242262240");
    expect(normalisePhone("12345")).toBeNull();
    expect(normalisePhone("1234567890")).toBeNull();
    expect(normalisePhone("phone")).toBeNull();
  });

  it("rejects details the server should not write to the sheet", () => {
    const all: Record<string, OptionId> = {};
    for (const item of AUDIT_QUESTIONS) all[item.id] = "B";
    const good = { name: "Asha", phone: "9242262240", clinicName: "City Clinic", language: "bn", answers: all };
    const first = AUDIT_QUESTIONS[0]?.id ?? "";
    expect(leadSchema.safeParse({ ...good, answers: { [first]: "B" } }).success).toBe(false);
    expect(leadSchema.safeParse({ ...good, answers: { ...all, [first]: "Z" } }).success).toBe(false);
    expect(leadSchema.safeParse(good).success).toBe(true);
    expect(leadSchema.safeParse({ ...good, phone: "92422" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...good, name: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...good, language: "fr" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...good, clinicName: "x".repeat(121) }).success).toBe(false);
  });

  it("keeps the details with the stored audit and drops incomplete ones", () => {
    const contact = { name: "Asha", phone: "9242262240", clinicName: "City Clinic" };
    expect(parseStoredAudit({ language: "en", answers: {}, contact }).contact).toEqual(contact);
    expect(parseStoredAudit({ language: "en", answers: {}, contact: { name: "Asha" } }).contact).toBeNull();
  });

  it("puts the clinic name on the report and in the WhatsApp message only when it was given", () => {
    const answers: Record<string, OptionId> = {};
    for (const item of AUDIT_QUESTIONS) answers[item.id] = "C";
    const scores = calculateAuditResults(answers);
    const named = generatePersonalisedReport(answers, scores, "en", null, "City Clinic");
    expect(named.clinicName).toBe("City Clinic");
    expect(named.whatsappMessage).toBe(
      `${getTranslation("en").report.ui.whatsappMessage}\nClinic: City Clinic`,
    );
    const unnamed = generatePersonalisedReport(answers, scores, "en");
    expect(unnamed.clinicName).toBeNull();
    expect(unnamed.whatsappMessage).toBe(getTranslation("en").report.ui.whatsappMessage);
  });

  it("saves the ten answers and the report summary beside the details, in English", () => {
    const answers: Record<string, OptionId> = {};
    [..."ABCADBBCBD"].forEach((letter, index) => {
      const item = AUDIT_QUESTIONS[index];
      if (item) answers[item.id] = letter as OptionId;
    });
    const cells = buildResponseCells({ answers, clinicName: "City Clinic" });
    expect(LEAD_SHEET_HEADERS).toHaveLength(5 + cells.length);
    expect(cells).toHaveLength(16);
    const en = getTranslation("en");
    expect(cells[0]).toBe(`A – ${en.questions["appointment-no-shows"].options.A}`);
    expect(cells[9]).toBe(`D – ${en.questions["digital-patient-acquisition"].options.D}`);
    expect(cells[10]).toBe("73% – Generally organised, with opportunities to improve");
    expect(cells[11]).toBe("56% – Several opportunities to strengthen your digital presence");
    expect(cells[13]).toBe(
      [
        `1. ${en.report.questions["unconverted-enquiries"].opportunities.C.title}`,
        `2. ${en.report.questions["whatsapp-phone-enquiries"].opportunities.C.title}`,
        `3. ${en.report.questions["patient-follow-ups"].opportunities.B.title}`,
      ].join("\n"),
    );
    expect(cells[14]).toBe(
      [en.questions["reception-workload"].gapLabel, en.questions["digital-patient-acquisition"].gapLabel].join("\n"),
    );
  });

  it("saves again only when the details or the answers have changed", () => {
    const contact = { name: "Asha", phone: "9242262240", clinicName: "City Clinic" };
    const first = AUDIT_QUESTIONS[0]?.id ?? "";
    expect(leadSignature(contact, { [first]: "A" })).toBe(leadSignature(contact, { [first]: "A" }));
    expect(leadSignature(contact, { [first]: "A" })).not.toBe(leadSignature(contact, { [first]: "B" }));
    expect(leadSignature(contact, {})).not.toBe(leadSignature({ ...contact, name: "Ravi" }, {}));
  });

  it("uses a Google service account directly when one is configured for Vercel", async () => {
    const keyPair = await crypto.subtle.generateKey(
      {
        name: "RSASSA-PKCS1-v1_5",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["sign", "verify"],
    );
    const exportedKey = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
    const base64 = Buffer.from(exportedKey).toString("base64");
    const pem = `-----BEGIN PRIVATE KEY-----\n${base64.match(/.{1,64}/g)?.join("\n")}\n-----END PRIVATE KEY-----\n`;
    const previous = process.env["GOOGLE_SERVICE_ACCOUNT_JSON"];
    process.env["GOOGLE_SERVICE_ACCOUNT_JSON"] = JSON.stringify({
      client_email: "audit@example.iam.gserviceaccount.com",
      private_key: pem,
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: "test-access-token" }) })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const answers: Record<string, OptionId> = {};
    for (const item of AUDIT_QUESTIONS) answers[item.id] = "B";

    try {
      await appendLeadRow(
        { name: "Test User", phone: "9000000000", clinicName: "Test Clinic", language: "en", answers },
        new Date("2026-12-17T18:00:00Z"),
      );
      expect(fetchMock).toHaveBeenCalledTimes(2);
      const tokenCall = fetchMock.mock.calls[0];
      const appendCall = fetchMock.mock.calls[1];
      expect(tokenCall?.[0]).toBe("https://oauth2.googleapis.com/token");
      const tokenBody = (tokenCall?.[1] as RequestInit | undefined)?.body as URLSearchParams;
      expect(tokenBody.get("assertion")).toBeTruthy();
      expect(appendCall?.[0]).toBe(
        "https://sheets.googleapis.com/v4/spreadsheets/1BfsjgCo45RmM3TbpYfi6_zOtcHHL_v6iqU81dz_-0Fg/values/Sheet1!A:U:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS",
      );
      expect((appendCall?.[1] as RequestInit | undefined)?.headers).toMatchObject({
        Authorization: "Bearer test-access-token",
      });
    } finally {
      if (previous === undefined) delete process.env["GOOGLE_SERVICE_ACCOUNT_JSON"];
      else process.env["GOOGLE_SERVICE_ACCOUNT_JSON"] = previous;
      vi.unstubAllGlobals();
    }
  });
});
