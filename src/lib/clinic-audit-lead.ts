import { z } from "zod";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, validatePhoneNumberLength } from "libphonenumber-js/min";
import { isAuditComplete, OPTION_IDS, sanitizeAnswers, type AuditAnswers } from "./clinic-audit";

/** The visitor's contact details, collected after the last question. */
export interface AuditContact {
  name: string;
  phone: string;
  /** Optional only for older stored audits; omitted means India. */
  countryCode?: string;
  clinicName: string;
}

export const DEFAULT_COUNTRY_CODE = "+91";
export const CONTACT_LIMITS = { name: 80, clinicName: 120, phoneInput: 10, countryCode: 4 } as const;
const CALLING_CODES = new Set(getCountries().map((country) => `+${getCountryCallingCode(country)}`));

export function normaliseCountryCode(input: string): string | null {
  const code = `+${input.trim().replace(/^\+/, "")}`;
  return CALLING_CODES.has(code) ? code : null;
}

/** Indian mobiles have ten digits; other codes use their supported lengths, bounded by 15 international digits. */
export function phoneDigitLimit(countryCode: string): number {
  if (countryCode === DEFAULT_COUNTRY_CODE) return 10;
  const maximum = 15 - countryCode.replace(/\D/g, "").length;
  if (normaliseCountryCode(countryCode) === null) return maximum;
  for (let digits = maximum; digits >= 4; digits -= 1) {
    if (validatePhoneNumberLength(`${countryCode}${"7".repeat(digits)}`) === undefined) return digits;
  }
  return maximum;
}

/** Used for typing and pasting; stores only national-number digits, never the country code. */
export function limitPhoneInput(input: string, countryCode: string = DEFAULT_COUNTRY_CODE): string {
  let digits = input.replace(/\D/g, "");
  const code = countryCode.replace(/\D/g, "");
  if (input.trim().startsWith("+") && digits.startsWith(code)) digits = digits.slice(code.length);
  else if (countryCode === DEFAULT_COUNTRY_CODE && digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (countryCode === DEFAULT_COUNTRY_CODE && digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, phoneDigitLimit(countryCode));
}

/**
 * An Indian mobile number as its ten digits, or null when it is not one.
 * Spaces, dashes, a leading 0 and the +91 country code are accepted.
 */
export function normalisePhone(input: string, countryCode: string = DEFAULT_COUNTRY_CODE): string | null {
  const code = normaliseCountryCode(countryCode);
  if (code === null || !/^[+\d\s()-]+$/.test(input)) return null;
  let digits = input.replace(/\D/g, "");
  if (input.trim().startsWith("+") && digits.startsWith(code.slice(1))) digits = digits.slice(code.length - 1);
  if (code === DEFAULT_COUNTRY_CODE) {
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
  }
  if (digits.length > phoneDigitLimit(code)) return null;
  const parsed = parsePhoneNumberFromString(`${code}${digits}`);
  return parsed?.countryCallingCode === code.slice(1) && parsed.isPossible() ? parsed.nationalNumber : null;
}

export type ContactField = keyof AuditContact;

/** Trimmed, checked details, or the fields that need correcting. */
export function validateContact(
  input: AuditContact,
): { ok: true; contact: AuditContact } | { ok: false; invalid: readonly ContactField[] } {
  const name = input.name.trim().replace(/\s+/g, " ");
  const clinicName = input.clinicName.trim().replace(/\s+/g, " ");
  const countryCode = normaliseCountryCode(input.countryCode ?? DEFAULT_COUNTRY_CODE);
  const phone = countryCode === null ? null : normalisePhone(input.phone, countryCode);
  const invalid: ContactField[] = [];
  if (name.length === 0 || name.length > CONTACT_LIMITS.name) invalid.push("name");
  if (countryCode === null) invalid.push("countryCode");
  if (phone === null) invalid.push("phone");
  if (clinicName.length === 0 || clinicName.length > CONTACT_LIMITS.clinicName) invalid.push("clinicName");
  if (invalid.length > 0 || phone === null || countryCode === null) return { ok: false, invalid };
  return { ok: true, contact: { name, phone, countryCode, clinicName } };
}

/** What the server accepts: already-normalised details plus the audit language. */
export const leadSchema = z.object({
  name: z.string().trim().min(1).max(CONTACT_LIMITS.name),
  countryCode: z.string().default(DEFAULT_COUNTRY_CODE).refine((value) => normaliseCountryCode(value) === value),
  phone: z.string().regex(/^\d{4,14}$/),
  clinicName: z.string().trim().min(1).max(CONTACT_LIMITS.clinicName),
  language: z.enum(["en", "hi", "bn", "as"]),
  /** The ten answers as option ids, so the server can rebuild the scores and report itself. */
  answers: z
    .record(z.string().max(60), z.enum(OPTION_IDS))
    .refine((value) => isAuditComplete(sanitizeAnswers(value)), "All ten questions need an answer")
    .transform((value) => sanitizeAnswers(value)),
}).refine((value) => normalisePhone(value.phone, value.countryCode) === value.phone, { path: ["phone"], message: "Invalid phone number length for the country code" });
export type LeadInput = z.infer<typeof leadSchema>;

/** Identifies one saved submission, so the same details and answers are not saved twice. */
export function leadSignature(contact: AuditContact, answers: AuditAnswers): string {
  const sorted = Object.keys(answers)
    .sort()
    .map((id) => `${id}:${answers[id] ?? ""}`);
  const code = contact.countryCode ?? DEFAULT_COUNTRY_CODE;
  // Keep old Indian signatures stable; other codes must distinguish otherwise-identical contacts.
  const phone = code === DEFAULT_COUNTRY_CODE ? contact.phone : `${code} ${contact.phone}`;
  return [contact.name, phone, contact.clinicName, ...sorted].join("|");
}
