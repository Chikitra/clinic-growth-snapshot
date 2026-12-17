import { as } from "./as";
import { bn } from "./bn";
import { en } from "./en";
import { hi } from "./hi";
import { LANGUAGE_CODES, type AuditTranslation, type LanguageCode } from "./types";

export {
  LANGUAGE_CODES,
  type AuditTranslation,
  type LanguageCode,
  type QuestionReportText,
  type QuestionText,
  type ReportTranslation,
} from "./types";

/**
 * The single translation dictionary for the clinic audit. Every visitor-facing
 * word comes from here; components never hold language-specific text.
 */
export const TRANSLATIONS: Readonly<Record<LanguageCode, AuditTranslation>> = { en, hi, bn, as };

export const DEFAULT_LANGUAGE: LanguageCode = "en";

/** Names shown on the language cards: own script first, English name beside it. */
export const LANGUAGES: readonly { code: LanguageCode; nativeName: string; englishName: string }[] =
  [
    { code: "en", nativeName: en.languageName, englishName: "English" },
    { code: "hi", nativeName: hi.languageName, englishName: "Hindi" },
    { code: "bn", nativeName: bn.languageName, englishName: "Bengali" },
    { code: "as", nativeName: as.languageName, englishName: "Assamese" },
  ];

export function isLanguageCode(value: unknown): value is LanguageCode {
  return LANGUAGE_CODES.some((code) => code === value);
}

export function getTranslation(language: LanguageCode | null | undefined): AuditTranslation {
  return TRANSLATIONS[language ?? DEFAULT_LANGUAGE];
}

/** Replaces {name} placeholders in a translated sentence. */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}
