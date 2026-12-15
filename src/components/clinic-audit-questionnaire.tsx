import { useState } from "react";
import { useHydrated, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import {
  AUDIT_QUESTIONS,
  canProceed,
  progressPercent,
  type AuditOption,
} from "@/lib/clinic-audit";
import { setAuditAnswer, useAuditAnswers } from "@/lib/clinic-audit-store";

const TOTAL = AUDIT_QUESTIONS.length;

export function ClinicAuditQuestionnaire() {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const answers = useAuditAnswers();
  const [index, setIndex] = useState(0);

  const current = AUDIT_QUESTIONS[index];
  if (!current) return null;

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
              QUESTION {index + 1} OF {TOTAL}
            </p>
            <p className="text-xs font-semibold tabular-nums text-primary-foreground/70">
              {percent}%
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Audit progress"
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
            You're making progress – this takes approximately 2 minutes.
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
              {current.topic}
            </p>
          </div>
          <h1
            id={headingId}
            className="text-balance mt-4 font-display text-xl font-bold leading-snug tracking-[-0.015em] text-foreground sm:text-2xl"
          >
            {current.prompt}
          </h1>

          <div role="radiogroup" aria-labelledby={headingId} className="mt-4 grid gap-2.5 sm:mt-6 sm:gap-3">
            {current.options.map((option) => (
              <AnswerCard
                key={option.id}
                option={option}
                selected={selected === option.id}
                onSelect={() => setAuditAnswer(current.id, option.id)}
              />
            ))}
          </div>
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
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 px-5 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={!nextEnabled}
            className="inline-flex min-h-12 min-w-32 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 text-sm font-semibold text-cta-foreground shadow-cta transition-all duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:bg-cta"
          >
            {isLast ? "Complete Audit" : "Next"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </ClinicAuditShell>
  );
}

function AnswerCard({
  option,
  selected,
  onSelect,
}: {
  option: AuditOption;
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
        {option.id}
      </span>
      <span className="min-w-0 text-[0.9375rem] leading-6 sm:text-base">
        <span className="sr-only">{option.id}. </span>
        {option.text}
      </span>
      <Check
        aria-hidden="true"
        className={`hidden size-5 shrink-0 transition-opacity sm:block duration-200 ${selected ? "opacity-100" : "opacity-0"}`}
        strokeWidth={2.5}
      />
    </button>
  );
}
