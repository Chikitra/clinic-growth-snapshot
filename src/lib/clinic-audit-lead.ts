import { z } from "zod";
import { isAuditComplete, OPTION_IDS, sanitizeAnswers, type AuditAnswers } from "./clinic-audit";

/** The visitor's contact details, collected after the last question. */
export interface AuditContact {
  name: string;
  phone: string;
  clinicName: string;
}

export const CONTACT_LIMITS = { name: 80, clinicName: 120, phoneInput: 20 } as const;

/**
 * An Indian mobile number as its ten digits, or null when it is not one.
 * Spaces, dashes, a leading 0 and the +91 country code are accepted.
 */
export function normalisePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export type ContactField = keyof AuditContact;

/** Trimmed, checked details, or the fields that need correcting. */
export function validateContact(
  input: AuditContact,
): { ok: true; contact: AuditContact } | { ok: false; invalid: readonly ContactField[] } {
  const name = input.name.trim().replace(/\s+/g, " ");
  const clinicName = input.clinicName.trim().replace(/\s+/g, " ");
  const phone = normalisePhone(input.phone);
  const invalid: ContactField[] = [];
  if (name.length === 0 || name.length > CONTACT_LIMITS.name) invalid.push("name");
  if (phone === null) invalid.push("phone");
  if (clinicName.length === 0 || clinicName.length > CONTACT_LIMITS.clinicName) invalid.push("clinicName");
  if (invalid.length > 0 || phone === null) return { ok: false, invalid };
  return { ok: true, contact: { name, phone, clinicName } };
}

/** What the server accepts: already-normalised details plus the audit language. */
export const leadSchema = z.object({
  name: z.string().trim().min(1).max(CONTACT_LIMITS.name),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  clinicName: z.string().trim().min(1).max(CONTACT_LIMITS.clinicName),
  language: z.enum(["en", "hi", "bn", "as"]),
  /** The ten answers as option ids, so the server can rebuild the scores and report itself. */
  answers: z
    .record(z.string().max(60), z.enum(OPTION_IDS))
    .refine((value) => isAuditComplete(sanitizeAnswers(value)), "All ten questions need an answer")
    .transform((value) => sanitizeAnswers(value)),
});
export type LeadInput = z.infer<typeof leadSchema>;

/** Identifies one saved submission, so the same details and answers are not saved twice. */
export function leadSignature(contact: AuditContact, answers: AuditAnswers): string {
  const sorted = Object.keys(answers)
    .sort()
    .map((id) => `${id}:${answers[id] ?? ""}`);
  return [contact.name, contact.phone, contact.clinicName, ...sorted].join("|");
}
