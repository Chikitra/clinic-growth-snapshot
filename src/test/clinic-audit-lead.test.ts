import { describe, expect, it } from "vitest";
import { AUDIT_QUESTIONS, type OptionId } from "@/lib/clinic-audit";
import { getTranslation } from "@/lib/clinic-audit-i18n";
import { leadSchema, normalisePhone, validateContact } from "@/lib/clinic-audit-lead";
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
    const good = { name: "Asha", phone: "9242262240", clinicName: "City Clinic", language: "bn" };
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
});
