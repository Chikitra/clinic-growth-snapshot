import { describe, expect, it, vi } from "vitest";
import { AUDIT_QUESTIONS, type OptionId } from "@/lib/clinic-audit";
import { getTranslation } from "@/lib/clinic-audit-i18n";
import { leadSchema, leadSignature, limitPhoneInput, normalisePhone, normaliseCountryCode, phoneDigitLimit, validateContact } from "@/lib/clinic-audit-lead";
import { auditIdempotencyKey, buildAuditEmail, sendAuditEmail } from "@/lib/clinic-audit-email.server";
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
      contact: { name: "Asha Roy", phone: "9242262240", clinicName: "City Clinic", countryCode: "+91" },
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

  it("limits Indian mobile input to ten digits, strips formatting and handles pasted country codes", () => {
    expect(phoneDigitLimit("+91")).toBe(10);
    expect(phoneDigitLimit("+1")).toBe(10);
    expect(phoneDigitLimit("+44")).toBe(10);
    expect(limitPhoneInput("9242262240999", "+91")).toBe("9242262240");
    expect(limitPhoneInput("+91 92422-62240", "+91")).toBe("9242262240");
    expect(limitPhoneInput("09242262240", "+91")).toBe("9242262240");
    expect(limitPhoneInput("924ab2262240", "+91")).toBe("9242262240");
    expect(normalisePhone("924226224", "+91")).toBeNull();
    expect(normalisePhone("92422622400", "+91")).toBeNull();
    expect(normaliseCountryCode("+999")).toBeNull();
    expect(normaliseCountryCode("91")).toBe("+91");
  });

  it("defaults older submissions to India and validates other calling codes on the server", () => {
    const answers = Object.fromEntries(AUDIT_QUESTIONS.map((item) => [item.id, "A" as const]));
    const lead = { name: "Test", phone: "9242262240", clinicName: "Test Clinic", language: "en", answers };
    expect(leadSchema.parse(lead).countryCode).toBe("+91");
    expect(leadSchema.safeParse({ ...lead, phone: "924226224" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, phone: "92422622400" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, countryCode: "+999" }).success).toBe(false);
    const uk = { ...lead, countryCode: "+44", phone: "7700900123" };
    const parsed = leadSchema.parse(uk);
    expect(parsed.countryCode).toBe("+44");
    expect(buildAuditEmail(parsed).text).toContain("Phone number: +44 7700900123");
    expect(leadSchema.safeParse({ ...uk, phone: "77009" }).success).toBe(false);
    expect(leadSignature(parsed, answers)).not.toBe(leadSignature({ ...parsed, countryCode: "+91" }, answers));
    expect(parseStoredAudit({ contact: { name: "Test", phone: "9242262240", clinicName: "Test" } }).contact?.countryCode).toBe("+91");
  });

  it("keeps the details with the stored audit and drops incomplete ones", () => {
    const contact = { name: "Asha", phone: "9242262240", clinicName: "City Clinic", countryCode: "+91" };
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

  it("emails the details, ten answers, scores, weaknesses and recommendations, in English", () => {
    const answers: Record<string, OptionId> = {};
    [..."ABCADBBCBD"].forEach((letter, index) => {
      const item = AUDIT_QUESTIONS[index];
      if (item) answers[item.id] = letter as OptionId;
    });
    const en = getTranslation("en");
    const email = buildAuditEmail(
      { name: "Asha Roy", phone: "9242262240", countryCode: "+91", clinicName: "City <b>Clinic</b>", language: "bn", answers },
      new Date("2026-12-17T18:00:00Z"),
    );
    expect(email.subject).toBe("New clinic audit: City <b>Clinic</b> – Asha Roy");
    expect(email.html).toContain("City &lt;b&gt;Clinic&lt;/b&gt;");
    expect(email.html).not.toContain("<b>Clinic</b>");
    expect(email.text).toContain("Phone number: +91 9242262240");
    expect(email.text).toContain("Audit language: Bengali");
    expect(email.text).toContain("Patient management & operations: 61% – Several processes may benefit from improvement");
    expect(email.text).toContain("Digital presence & growth: 42% – Significant opportunities to review and strengthen your digital presence");
    expect(email.text).toContain(`Q1. ${en.questions["appointment-no-shows"].topic}: A – ${en.questions["appointment-no-shows"].options.A}`);
    expect(email.text).toContain(`Q10. ${en.questions["digital-patient-acquisition"].topic}: D – ${en.questions["digital-patient-acquisition"].options.D}`);
    const top = en.report.questions["unconverted-enquiries"];
    expect(email.text).toContain(`1. ${top.opportunities.C.title}`);
    expect(email.text).toContain(`   - ${top.steps.process[0]}`);
    expect(email.text).toContain(`- ${en.questions["reception-workload"].gapLabel}`);
  });

  it("includes zero scores and tracking gaps in emails for all-D audits in every language", () => {
    const answers = Object.fromEntries(AUDIT_QUESTIONS.map((item) => [item.id, "D" as const]));
    for (const language of ["en", "hi", "bn", "as"] as const) {
      const email = buildAuditEmail({ name: "Test", phone: "9000000000", countryCode: "+91", clinicName: "Test Clinic", language, answers });
      expect(email.text).toContain("Patient management & operations: 0% –");
      expect(email.text).toContain("Digital presence & growth: 0% –");
      expect(email.html).toContain("0% –");
      expect(email.text).toContain("TRACKING GAPS (D ANSWERS)");
    }
  });

  it("saves again only when the details or the answers have changed", () => {
    const contact = { name: "Asha", phone: "9242262240", clinicName: "City Clinic" };
    const first = AUDIT_QUESTIONS[0]?.id ?? "";
    expect(leadSignature(contact, { [first]: "A" })).toBe(leadSignature(contact, { [first]: "A" }));
    expect(leadSignature(contact, { [first]: "A" })).not.toBe(leadSignature(contact, { [first]: "B" }));
    expect(leadSignature(contact, {})).not.toBe(leadSignature({ ...contact, name: "Ravi" }, {}));
  });

  it("reports success only when Resend accepts the email, and sends a repeat with the same key", async () => {
    const answers: Record<string, OptionId> = {};
    for (const item of AUDIT_QUESTIONS) answers[item.id] = "B";
    const lead = { name: "Test User", phone: "9000000000", countryCode: "+91", clinicName: "Test Clinic", language: "en" as const, answers };
    const names = ["RESEND_API_KEY", "AUDIT_RECIPIENT_EMAIL", "AUDIT_FROM_EMAIL"] as const;
    const previous = names.map((name) => process.env[name]);
    process.env["RESEND_API_KEY"] = "re_test_key";
    process.env["AUDIT_RECIPIENT_EMAIL"] = "owner@example.com";
    process.env["AUDIT_FROM_EMAIL"] = "Chikitra Audit <audit@example.com>";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "email-1" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "email-1" }) })
      .mockResolvedValueOnce({ ok: false, status: 403, text: async () => "domain not verified" })
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", fetchMock);

    try {
      await sendAuditEmail(lead);
      await sendAuditEmail(lead);
      const first = fetchMock.mock.calls[0];
      const init = first?.[1] as { headers: Record<string, string>; body: string };
      expect(first?.[0]).toBe("https://api.resend.com/emails");
      expect(init.headers["Authorization"]).toBe("Bearer re_test_key");
      const body = JSON.parse(init.body) as Record<string, unknown>;
      expect(body["to"]).toEqual(["owner@example.com"]);
      expect(body["from"]).toBe("Chikitra Audit <audit@example.com>");
      const repeat = fetchMock.mock.calls[1]?.[1] as { headers: Record<string, string> };
      expect(repeat.headers["Idempotency-Key"]).toBe(init.headers["Idempotency-Key"]);
      expect(init.headers["Idempotency-Key"]).toBe(await auditIdempotencyKey(lead));
      expect(await auditIdempotencyKey({ ...lead, name: "Other User" })).not.toBe(await auditIdempotencyKey(lead));

      await expect(sendAuditEmail(lead)).rejects.toThrow("Resend request failed [403]");
      await expect(sendAuditEmail(lead)).rejects.toThrow("did not confirm");
      delete process.env["AUDIT_RECIPIENT_EMAIL"];
      await expect(sendAuditEmail(lead)).rejects.toThrow("AUDIT_RECIPIENT_EMAIL is not configured");
    } finally {
      names.forEach((name, index) => {
        const value = previous[index];
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      });
      vi.unstubAllGlobals();
    }
  });
});
