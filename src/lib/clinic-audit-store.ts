import { useSyncExternalStore } from "react";
import { sanitizeAnswers, type AuditAnswers, type OptionId } from "./clinic-audit";

/**
 * Holds the visitor's audit answers for the whole visit. They are mirrored to
 * sessionStorage so a refresh or the results screen can still read them.
 */
const STORAGE_KEY = "chikitra-clinic-audit-answers";
const EMPTY: AuditAnswers = {};

let answers: AuditAnswers = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) answers = sanitizeAnswers(JSON.parse(raw));
  } catch {
    answers = EMPTY;
  }
}

function commit(next: AuditAnswers) {
  answers = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode); answers stay in memory.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AuditAnswers {
  load();
  return answers;
}

function getServerSnapshot(): AuditAnswers {
  return EMPTY;
}

/** One answer per question: choosing again replaces the earlier choice. */
export function setAuditAnswer(questionId: string, optionId: OptionId) {
  load();
  commit({ ...answers, [questionId]: optionId });
}

export function useAuditAnswers(): AuditAnswers {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
