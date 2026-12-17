import { useSyncExternalStore } from "react";
import { sanitizeAnswers, type AuditAnswers, type OptionId } from "./clinic-audit";
import type { AuditContact } from "./clinic-audit-lead";
import {
  DEFAULT_LANGUAGE,
  getTranslation,
  isLanguageCode,
  type AuditTranslation,
  type LanguageCode,
} from "./clinic-audit-i18n";

/**
 * Holds the visitor's chosen language and audit answers for the whole visit.
 * They are mirrored to sessionStorage as { language, answers, completedAt, contact } so a refresh or
 * the results screen can still read them. Answers are stored as option ids
 * (A–D), never as translated text, so they mean the same in every language.
 */
const STORAGE_KEY = "chikitra-clinic-audit-answers";
const EMPTY: AuditAnswers = {};

export interface StoredAudit {
  language: LanguageCode | null;
  answers: AuditAnswers;
  /** ISO date and time the visitor finished the audit, or null. */
  completedAt: string | null;
  /** Name, phone number and clinic name, once the visitor has given them. */
  contact: AuditContact | null;
  /** Which details and answers were last saved to the sheet (see leadSignature). */
  savedSignature: string | null;
}

function parseContact(raw: unknown): AuditContact | null {
  if (typeof raw !== "object" || raw === null) return null;
  const record = raw as Record<string, unknown>;
  const name = record["name"];
  const phone = record["phone"];
  const clinicName = record["clinicName"];
  if (typeof name !== "string" || typeof phone !== "string" || typeof clinicName !== "string") {
    return null;
  }
  if (!name || !phone || !clinicName) return null;
  const countryCode = record["countryCode"];
  return { name, phone, clinicName, countryCode: typeof countryCode === "string" ? countryCode : "+91" };
}

/** Reads a stored value; an older value holding only the answers is still accepted. */
export function parseStoredAudit(raw: unknown): StoredAudit {
  if (typeof raw !== "object" || raw === null) {
    return { language: null, answers: EMPTY, completedAt: null, contact: null, savedSignature: null };
  }
  const record = raw as Record<string, unknown>;
  const stored = record["answers"];
  const hasAnswers = typeof stored === "object" && stored !== null;
  const language = record["language"];
  const completedAt = record["completedAt"];
  return {
    language: isLanguageCode(language) ? language : null,
    answers: sanitizeAnswers(hasAnswers ? stored : raw),
    completedAt:
      typeof completedAt === "string" && !Number.isNaN(Date.parse(completedAt)) ? completedAt : null,
    contact: parseContact(record["contact"]),
    savedSignature: typeof record["savedSignature"] === "string" ? record["savedSignature"] : null,
  };
}

let answers: AuditAnswers = EMPTY;
let language: LanguageCode | null = null;
let completedAt: string | null = null;
let contact: AuditContact | null = null;
let savedSignature: string | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) ({ language, answers, completedAt, contact, savedSignature } = parseStoredAudit(JSON.parse(raw)));
  } catch {
    answers = EMPTY;
    language = null;
    completedAt = null;
    contact = null;
    savedSignature = null;
  }
}

function commit() {
  try {
    const stored: StoredAudit = { language, answers, completedAt, contact, savedSignature };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage can be unavailable (private mode); the audit stays in memory.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getAnswersSnapshot(): AuditAnswers {
  load();
  return answers;
}

function getLanguageSnapshot(): LanguageCode | null {
  load();
  return language;
}

/** One answer per question: choosing again replaces the earlier choice. */
export function setAuditAnswer(questionId: string, optionId: OptionId) {
  load();
  answers = { ...answers, [questionId]: optionId };
  commit();
}

/** Records when the visitor finished the audit; finishing again updates it. */
export function markAuditCompleted(at: Date = new Date()) {
  load();
  completedAt = at.toISOString();
  commit();
}

function getCompletedAtSnapshot(): string | null {
  load();
  return completedAt;
}

/** When the visitor finished the audit, or null if they have not yet. */
export function useAuditCompletedAt(): string | null {
  return useSyncExternalStore(subscribe, getCompletedAtSnapshot, () => null);
}

/** Keeps the visitor's details for this visit, so the report can show the clinic name. */
export function setAuditContact(next: AuditContact, signature: string) {
  load();
  contact = next;
  savedSignature = signature;
  commit();
}

function getContactSnapshot(): AuditContact | null {
  load();
  return contact;
}

/** The visitor's details, or null when they have not given them yet. */
export function useAuditContact(): AuditContact | null {
  return useSyncExternalStore(subscribe, getContactSnapshot, () => null);
}

function getSavedSignatureSnapshot(): string | null {
  load();
  return savedSignature;
}

/** The signature of what was last saved to the sheet, or null. */
export function useAuditSavedSignature(): string | null {
  return useSyncExternalStore(subscribe, getSavedSignatureSnapshot, () => null);
}

/** Changing language never touches the answers. */
export function setAuditLanguage(next: LanguageCode) {
  load();
  language = next;
  commit();
}

export function useAuditAnswers(): AuditAnswers {
  return useSyncExternalStore(subscribe, getAnswersSnapshot, () => EMPTY);
}

/** The language the visitor chose, or null when they have not chosen yet. */
export function useAuditLanguage(): LanguageCode | null {
  return useSyncExternalStore(subscribe, getLanguageSnapshot, () => null);
}

/** The wording for the visitor's language; English until they choose one. */
export function useAuditTranslation(): {
  language: LanguageCode;
  hasChosenLanguage: boolean;
  t: AuditTranslation;
} {
  const chosen = useAuditLanguage();
  return {
    language: chosen ?? DEFAULT_LANGUAGE,
    hasChosenLanguage: chosen !== null,
    t: getTranslation(chosen),
  };
}
