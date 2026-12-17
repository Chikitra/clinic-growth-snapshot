import { describe, expect, it } from "vitest";
import { buildWhatsAppLink, CHIKITRA_WHATSAPP_NUMBER } from "@/lib/chikitra-contact";
import { AUDIT_QUESTIONS, OPTION_IDS, type OptionId } from "@/lib/clinic-audit";
import { getTranslation, LANGUAGE_CODES } from "@/lib/clinic-audit-i18n";
import {
  CHIKITRA_SERVICE_IDS,
  generateBetterProcess,
  generateClinicStrengths,
  generateImprovementOpportunities,
  generatePersonalisedReport,
  generateWhyItMatters,
  mapChikitraServices,
  rankImprovementOpportunities,
} from "@/lib/clinic-audit-report";
import { calculateAuditResults } from "@/lib/clinic-audit-scoring";
import { parseStoredAudit } from "@/lib/clinic-audit-store";

/** Answers for questions 1..10 in order, e.g. "ABCADBBCBD". */
function answers(letters: string): Record<string, OptionId> {
  const result: Record<string, OptionId> = {};
  [...letters].forEach((letter, index) => {
    const item = AUDIT_QUESTIONS[index];
    const optionId = OPTION_IDS.find((id) => id === letter);
    if (item && optionId) result[item.id] = optionId;
  });
  return result;
}

function report(letters: string, language: "en" | "hi" | "bn" | "as" = "en") {
  const given = answers(letters);
  return generatePersonalisedReport(given, calculateAuditResults(given), language);
}

describe("personalised clinic audit report", () => {
  it("ranks C answers first, then B, then D, and never lists an A answer", () => {
    const ranked = rankImprovementOpportunities(answers("ADBCAAAAAA"));
    expect(ranked.map((item) => [item.questionNumber, item.optionId, item.priority])).toEqual([
      [4, "C", 3],
      [3, "B", 2],
      [2, "D", 1],
    ]);
  });

  it("breaks ties by follow-up and recovery, enquiries, reception, records and slots, Google and digital, then reviews", () => {
    const ranked = rankImprovementOpportunities(answers("CCCCCCCCCC"));
    expect(ranked.map((item) => item.questionNumber)).toEqual([1, 2, 3, 8, 5, 4, 6, 7, 10, 9]);
    expect(generateImprovementOpportunities(answers("CCCCCCCCCC")).map((i) => i.questionId)).toEqual([
      "appointment-no-shows",
      "patient-follow-ups",
      "unconverted-enquiries",
    ]);
  });

  it("acknowledges strong processes and invents no opportunity when every answer is A", () => {
    const result = report("AAAAAAAAAA");
    expect(result.allStrong).toBe(true);
    expect(result.opportunities).toEqual([]);
    expect(result.recommendedServices).toEqual([]);
    expect(result.strengths).toHaveLength(3);
    expect(result.strengths.every((item) => item.kind === "established")).toBe(true);
    expect(result.whatsappMessage).toBe(getTranslation("en").report.ui.whatsappMessageStrong);
  });

  it("shows zero scores for all-D answers in every language, retaining visibility gaps and no invented strengths", () => {
    for (const language of LANGUAGE_CODES) {
      const result = report("DDDDDDDDDD", language);
      expect(result.operational.score).toBe(0);
      expect(result.digital.score).toBe(0);
      expect(result.visibilityGaps).toHaveLength(10);
      expect(result.strengths).toEqual([]);
      expect(result.opportunities.every((item) => item.kind === "visibility")).toBe(true);
    }
  });

  it("shows fewer than three opportunities when the answers hold fewer", () => {
    const result = report("AAAAAAAAAB");
    expect(result.opportunities.map((item) => item.questionId)).toEqual(["digital-patient-acquisition"]);
    expect(result.allStrong).toBe(false);
  });

  it("labels D answers as visibility gaps, ranked below confirmed process answers", () => {
    const result = report("DDDAACAAAA");
    expect(result.opportunities.map((item) => [item.questionNumber, item.kind])).toEqual([
      [6, "process"],
      [1, "visibility"],
      [2, "visibility"],
    ]);
    const en = getTranslation("en").report.questions;
    expect(result.opportunities[1]?.whyItMatters).toBe(en["appointment-no-shows"].why.visibility);
    expect(result.opportunities[1]?.betterProcess).toEqual(en["appointment-no-shows"].steps.visibility);
  });

  it("builds strengths only from A (established) and B (foundation) answers", () => {
    expect(generateClinicStrengths(answers("CDCDCDCDCD"))).toEqual([]);
    const strengths = generateClinicStrengths(answers("BCDAACDCDC"));
    expect(strengths.map((item) => [item.questionNumber, item.kind])).toEqual([
      [4, "established"],
      [5, "established"],
      [1, "foundation"],
    ]);
  });

  it("focuses on digital opportunities when operations are strong, and the reverse", () => {
    const digital = report("AAAAAACCCC");
    expect(digital.opportunities.every((item) => item.section === "digital")).toBe(true);
    expect(digital.operational.score).toBe(100);
    const operational = report("CCCCCCAAAA");
    expect(operational.opportunities.every((item) => item.section === "operational")).toBe(true);
    expect(operational.digital.score).toBe(100);
  });

  it("recommends only the allowed Chikitra services, and only those tied to the listed opportunities", () => {
    const allowed = new Set<string>(CHIKITRA_SERVICE_IDS);
    for (const item of AUDIT_QUESTIONS) {
      expect(mapChikitraServices(item.id, "A")).toEqual([]);
      for (const optionId of ["B", "C", "D"] as const) {
        const services = mapChikitraServices(item.id, optionId);
        expect(services.length).toBeGreaterThan(0);
        for (const id of services) expect(allowed.has(id)).toBe(true);
      }
    }
    const result = report("AAAAAAAACA");
    expect(result.recommendedServices.map((service) => service.id)).toEqual(["google-profile", "reviews"]);
    expect(JSON.stringify(getTranslation("en").report).toLowerCase()).not.toMatch(
      /billing|payment|revenue|invoice/,
    );
  });

  it("gives why-it-matters and two to four steps for every B, C and D answer in every language", () => {
    for (const language of LANGUAGE_CODES) {
      for (const item of AUDIT_QUESTIONS) {
        expect(generateWhyItMatters(item.id, "A", language)).toBeNull();
        expect(generateBetterProcess(item.id, "A", language)).toEqual([]);
        for (const optionId of ["B", "C", "D"] as const) {
          expect(generateWhyItMatters(item.id, optionId, language)?.length).toBeGreaterThan(20);
          const steps = generateBetterProcess(item.id, optionId, language);
          expect(steps.length).toBeGreaterThanOrEqual(2);
          expect(steps.length).toBeLessThanOrEqual(4);
        }
      }
    }
  });

  it("ranks and scores identically in every language, with the wording in that language", () => {
    const reports = LANGUAGE_CODES.map((language) => report("ABCADBBCBD", language));
    for (const item of reports) {
      expect(item.opportunities.map((o) => [o.questionId, o.optionId, o.rank])).toEqual([
        ["unconverted-enquiries", "C", 1],
        ["whatsapp-phone-enquiries", "C", 2],
        ["patient-follow-ups", "B", 3],
      ]);
      expect(item.operational.score).toBe(61);
      expect(item.digital.score).toBe(42);
      expect(item.opportunities[0]?.title).toBe(
        getTranslation(item.language).report.questions["unconverted-enquiries"].opportunities.C.title,
      );
    }
    expect(new Set(reports.map((item) => item.opportunities[0]?.title)).size).toBe(4);
  });

  it("opens WhatsApp on 92422 62240 with the pre-filled message in the visitor's language", () => {
    expect(CHIKITRA_WHATSAPP_NUMBER).toBe("919242262240");
    for (const language of LANGUAGE_CODES) {
      const result = report("CCCCCCCCCC", language);
      const message = getTranslation(language).report.ui.whatsappMessage;
      expect(result.whatsappUrl).toBe(`https://wa.me/919242262240?text=${encodeURIComponent(message)}`);
      expect(message).toContain("Chikitra");
    }
    expect(buildWhatsAppLink("Hello", "")).toBeNull();
  });

  it("keeps the completion date and time with the stored answers", () => {
    const first = AUDIT_QUESTIONS[0]?.id ?? "";
    const stored = parseStoredAudit({
      language: "hi",
      answers: { [first]: "B" },
      completedAt: "2026-12-17T12:07:00.000Z",
    });
    expect(stored.completedAt).toBe("2026-12-17T12:07:00.000Z");
    expect(parseStoredAudit({ answers: {}, completedAt: "not a date" }).completedAt).toBeNull();
    const given = answers("AAAAAAAAAA");
    expect(
      generatePersonalisedReport(given, calculateAuditResults(given), "en", stored.completedAt).completedAt,
    ).toBe("2026-12-17T12:07:00.000Z");
  });
});
