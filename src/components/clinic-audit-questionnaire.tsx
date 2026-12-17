import { useEffect, useState } from "react";
import { useHydrated, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import { AUDIT_QUESTIONS, canProceed, OPTION_IDS, progressPercent, type OptionId } from "@/lib/clinic-audit";
import { fill } from "@/lib/clinic-audit-i18n";
import {
  markAuditCompleted,
  setAuditAnswer,
  useAuditAnswers,
  useAuditTranslation,
} from "@/lib/clinic-audit-store";

const TOTAL = AUDIT_QUESTIONS.length;

export function ClinicAuditQuestionnaire() {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const answers = useAuditAnswers();
  const { t, hasChosenLanguage } = useAuditTranslation();
  const [index, setIndex] = useState(0);
  const needsLanguage = hydrated && !hasChosenLanguage;

  // The audit always starts with the language choice.
  useEffect(() => {
    if (needsLanguage) void navigate({ to: "/clinic-audit/language", replace: true });
  }, [needsLanguage, navigate]);

  const current = AUDIT_QUESTIONS[index];
  if (!current) return null;
  if (needsLanguage) {
    return (
      <ClinicAuditShell ready={false} languageSwitch={false}>
        <p role="status" className="relative px-5 py-16 text-center text-sm text-primary-foreground/70">
          {t.ui.loading}
        </p>
      </ClinicAuditShell>
    );
  }

  const text = t.questions[current.id];

  const selected = answers[current.id];
  const isFirst = index === 0;
  const isLast = index === TOTAL - 1;
  const nextEnabled = hydrated && canProceed(current, answers);
  const percent = progressPercent(index, TOTAL);
  const headingId = `audit-question-${current.id}`;

  function goTo(nextIndex: number) {
    setIndex(nextIndex);
    window.scrollTo({ top: 0 });
  }

  function handleNext() {
    if (!canProceed(current, answers)) return;
    if (isLast) {
      markAuditCompleted();
      void navigate({ to: "/clinic-audit/results" });
      return;
    }
    goTo(index + 1);
  }

  return (
    <ClinicAuditShell ready={hydrated}>
      <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pt-6 sm:px-6 sm:pt-9">
        <section aria-label="Progress">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold tracking-[0.16em] text-brand-bright">
              {fill(t.ui.questionOf, { current: index + 1, total: TOTAL })}
            </p>
            <p className="text-xs font-semibold tabular-nums text-primary-foreground/70">
              {percent}%
            </p>
          </div>
          <div
            role="progressbar"
            aria-label={t.ui.progressLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-primary-foreground/15"
          >
            <div
              className="h-full rounded-full bg-brand-bright transition-[width] duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs leading-5 text-primary-foreground/70">
            {t.ui.progressNote}
          </p>
        </section>

        <section
          key={current.id}
          className="audit-copy-enter mt-5 rounded-3xl border border-brand-muted/30 bg-card p-4 text-card-foreground shadow-audit sm:mt-7 sm:p-8"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold tabular-nums text-accent-foreground"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <p className="min-w-0 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {text.topic}
            </p>
          </div>
          <h1
            id={headingId}
            className="text-balance mt-4 font-display text-xl font-bold leading-snug tracking-[-0.015em] text-foreground sm:text-2xl"
          >
            {text.prompt}
          </h1>

          <div role="radiogroup" aria-labelledby={headingId} className="mt-4 grid gap-2.5 sm:mt-6 sm:gap-3">
            {OPTION_IDS.map((optionId) => (
              <AnswerCard
                key={optionId}
                optionId={optionId}
                text={text.options[optionId]}
                selected={selected === optionId}
                onSelect={() => setAuditAnswer(current.id, optionId)}
              />
            ))}
          </div>
          {selected ? null : (
            <p className="mt-3.5 text-xs leading-5 text-muted-foreground">{t.ui.selectAnswerHint}</p>
          )}
        </section>

        <div className="flex-1" />
      </div>

      <nav
        aria-label="Questionnaire navigation"
        className="sticky bottom-0 z-10 mt-5 border-t border-brand-muted/20 bg-primary/90 backdrop-blur-md"
      >
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-5 py-3.5 sm:px-6 sm:py-5">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={isFirst}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 px-4 sm:px-5 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t.ui.previous}
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={!nextEnabled}
            className="inline-flex min-h-12 min-w-32 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-4 text-center text-sm leading-tight sm:px-6 font-semibold text-cta-foreground shadow-cta transition-all duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:bg-cta"
          >
            {isLast ? t.ui.completeAudit : t.ui.next}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </ClinicAuditShell>
  );
}

function AnswerCard({
  optionId,
  text,
  selected,
  onSelect,
}: {
  optionId: OptionId;
  text: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`group grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border-2 px-3.5 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-3.5 text-left transition-all duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:px-5 sm:py-4 ${
        selected
          ? "border-cta bg-cta text-cta-foreground shadow-cta"
          : "border-border bg-surface-subtle text-foreground hover:border-brand-muted hover:bg-accent"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors duration-200 ${
          selected
            ? "bg-cta-foreground text-cta"
            : "bg-card text-accent-foreground ring-1 ring-border group-hover:ring-brand-muted"
        }`}
      >
        {optionId}
      </span>
      <span className="min-w-0 text-[0.9375rem] leading-6 sm:text-base">
        <span className="sr-only">{optionId}. </span>
        {text}
      </span>
      <Check
        aria-hidden="true"
        className={`hidden size-5 shrink-0 transition-opacity sm:block duration-200 ${selected ? "opacity-100" : "opacity-0"}`}
        strokeWidth={2.5}
      />
    </button>
  );
}
