import { useSyncExternalStore } from "react";
import { sanitizeAnswers, type AuditAnswers, type OptionId } from "./clinic-audit";
import {
  DEFAULT_LANGUAGE,
  getTranslation,
  isLanguageCode,
  type AuditTranslation,
  type LanguageCode,
} from "./clinic-audit-i18n";

/**
 * Holds the visitor's chosen language and audit answers for the whole visit.
 * They are mirrored to sessionStorage as { language, answers } so a refresh or
 * the results screen can still read them. Answers are stored as option ids
 * (A–D), never as translated text, so they mean the same in every language.
 */
const STORAGE_KEY = "chikitra-clinic-audit-answers";
const EMPTY: AuditAnswers = {};

export interface StoredAudit {
  language: LanguageCode | null;
  answers: AuditAnswers;
}

/** Reads a stored value; an older value holding only the answers is still accepted. */
export function parseStoredAudit(raw: unknown): StoredAudit {
  if (typeof raw !== "object" || raw === null) return { language: null, answers: EMPTY };
  const record = raw as Record<string, unknown>;
  const stored = record["answers"];
  const hasAnswers = typeof stored === "object" && stored !== null;
  const language = record["language"];
  return {
    language: isLanguageCode(language) ? language : null,
    answers: sanitizeAnswers(hasAnswers ? stored : raw),
  };
}

let answers: AuditAnswers = EMPTY;
let language: LanguageCode | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) ({ language, answers } = parseStoredAudit(JSON.parse(raw)));
  } catch {
    answers = EMPTY;
    language = null;
  }
}

function commit() {
  try {
    const stored: StoredAudit = { language, answers };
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
