import { describe, expect, it } from "vitest";
import { AUDIT_QUESTIONS, OPTION_IDS, type OptionId } from "@/lib/clinic-audit";
import {
  fill,
  getTranslation,
  LANGUAGE_CODES,
  TRANSLATIONS,
  type LanguageCode,
} from "@/lib/clinic-audit-i18n";
import { calculateAuditResults, getScoreInterpretation } from "@/lib/clinic-audit-scoring";
import { parseStoredAudit } from "@/lib/clinic-audit-store";

/** Every string in a translation, with the path that leads to it. */
function strings(value: unknown, path = ""): Array<[string, string]> {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`));
}

const OTHER_LANGUAGES = LANGUAGE_CODES.filter((code) => code !== "en");

describe("clinic audit languages", () => {
  it("supports English, Hindi, Bengali and Assamese with their own names", () => {
    expect([...LANGUAGE_CODES]).toEqual(["en", "hi", "bn", "as"]);
    expect(LANGUAGE_CODES.map((code) => TRANSLATIONS[code].languageName)).toEqual([
      "English",
      "हिन्दी",
      "বাংলা",
      "অসমীয়া",
    ]);
  });

  it("translates all ten questions, forty answers and forty observations in every language", () => {
    for (const code of LANGUAGE_CODES) {
      const { questions } = getTranslation(code);
      for (const item of AUDIT_QUESTIONS) {
        const text = questions[item.id];
        expect(text.topic.length).toBeGreaterThan(0);
        expect(text.prompt.length).toBeGreaterThan(10);
        expect(text.gapLabel.length).toBeGreaterThan(0);
        for (const optionId of OPTION_IDS) {
          expect(text.options[optionId].length).toBeGreaterThan(10);
          expect(text.insights[optionId].length).toBeGreaterThan(40);
        }
      }
    }
  });

  it("leaves no English wording behind in Hindi, Bengali or Assamese", () => {
    const english = new Map(strings(getTranslation("en")));
    for (const code of OTHER_LANGUAGES) {
      for (const [path, text] of strings(getTranslation(code))) {
        expect(english.has(path), `${code}${path} is not an English key`).toBe(true);
        expect(text, `${code}${path} is still English`).not.toBe(english.get(path));
        // Only brand names and the placeholders may be in Latin letters.
        const latin = text
          .replace(/\{\w+\}/g, "")
          .replace(/Chikitra|Google|WhatsApp/g, "")
          .match(/[A-Za-z]{2,}/);
        expect(latin, `${code}${path} contains "${latin?.[0] ?? ""}"`).toBeNull();
      }
      expect(strings(getTranslation(code))).toHaveLength(english.size);
    }
  });

  it("keeps the same placeholders in every language", () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    const english = new Map(strings(getTranslation("en")));
    for (const code of OTHER_LANGUAGES) {
      for (const [path, text] of strings(getTranslation(code))) {
        expect(placeholders(text), `${code}${path}`).toEqual(placeholders(english.get(path) ?? ""));
      }
    }
    expect(fill("{current} / {total}", { current: 3, total: 10 })).toBe("3 / 10");
  });

  it("scores the same answers identically whatever the language", () => {
    const answers: Record<string, OptionId> = {};
    [..."ABCADBBCBD"].forEach((letter, index) => {
      const item = AUDIT_QUESTIONS[index];
      const optionId = OPTION_IDS.find((id) => id === letter);
      if (item && optionId) answers[item.id] = optionId;
    });
    const scores = LANGUAGE_CODES.map((language: LanguageCode) => {
      const stored = parseStoredAudit(JSON.parse(JSON.stringify({ language, answers })));
      expect(stored.language).toBe(language);
      return calculateAuditResults(stored.answers);
    });
    for (const result of scores) expect(result).toEqual(scores[0]);
    expect(scores[0]?.operational).toMatchObject({ pointsObtained: 11, maximumPoints: 18, score: 61 });
    expect(scores[0]?.digital).toMatchObject({ pointsObtained: 5, maximumPoints: 12, score: 42 });
    expect(getScoreInterpretation(73.33, "operational", "bn")).toBe(
      getTranslation("bn").results.interpretations.operational.good,
    );
  });

  it("keeps the answers when only the language is stored differently", () => {
    const first = AUDIT_QUESTIONS[0]?.id ?? "";
    expect(parseStoredAudit({ language: "as", answers: { [first]: "B" } })).toEqual({
      language: "as",
      answers: { [first]: "B" },
      completedAt: null,
      contact: null,
      savedSignature: null,
    });
    // A value saved before languages existed held only the answers.
    expect(parseStoredAudit({ [first]: "C" })).toEqual({
      language: null,
      answers: { [first]: "C" },
      completedAt: null,
      contact: null,
      savedSignature: null,
    });
    expect(parseStoredAudit({ language: "fr", answers: {} }).language).toBeNull();
  });
});
