import { useMemo } from "react";
import { Link, useHydrated } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Eye } from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import {
  calculateAuditResults,
  SECTION_TITLES,
  type AnswerInsight,
  type ScoreBand,
  type SectionScore,
} from "@/lib/clinic-audit-scoring";
import { useAuditAnswers } from "@/lib/clinic-audit-store";
import type { AuditSection } from "@/lib/clinic-audit";

const BAND_TEXT: Readonly<Record<ScoreBand, string>> = {
  strong: "text-score-strong",
  good: "text-score-good",
  fair: "text-score-fair",
  review: "text-score-review",
};
const BAND_BG: Readonly<Record<ScoreBand, string>> = {
  strong: "bg-score-strong",
  good: "bg-score-good",
  fair: "bg-score-fair",
  review: "bg-score-review",
};

const SECTIONS: readonly AuditSection[] = ["operational", "digital"];

function plural(count: number, singular: string, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function ClinicAuditResults() {
  const hydrated = useHydrated();
  const answers = useAuditAnswers();
  const results = useMemo(() => calculateAuditResults(answers), [answers]);

  if (!hydrated || !results.isComplete) {
    return (
      <ClinicAuditShell ready={hydrated}>
        <div className="relative mx-auto flex w-full max-w-lg flex-1 items-center px-5 py-10 sm:px-6">
          <div className="min-h-64 w-full rounded-3xl border border-brand-muted/30 bg-card p-8 text-center text-card-foreground shadow-audit sm:p-12">
            {hydrated ? (
              <>
                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <ClipboardList className="size-7" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h1 className="text-balance mt-6 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
                  Your audit isn't finished yet
                </h1>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Answer all ten questions to see your clinic audit results.
                </p>
                <Link
                  to="/clinic-audit"
                  className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 py-3 text-sm font-semibold text-cta-foreground shadow-cta transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Go to the questionnaire
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </>
            ) : null}
          </div>
        </div>
      </ClinicAuditShell>
    );
  }

  return (
    <ClinicAuditShell ready wide>
      <div className="relative mx-auto w-full max-w-4xl flex-1 px-5 pb-14 pt-8 sm:px-6 sm:pt-12">
        <header className="audit-copy-enter max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand-bright">
            AUDIT COMPLETE
          </p>
          <h1 className="text-balance mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-primary-foreground sm:text-4xl">
            Your Chikitra Clinic Audit Results
          </h1>
          <p className="mt-4 text-[0.9375rem] leading-7 text-primary-foreground/80 sm:text-base">
            Your responses have been analysed. Here's an overview of your clinic's patient
            management processes and digital growth readiness.
          </p>
        </header>

        <div className="audit-card-enter mt-8 grid gap-5 md:grid-cols-2">
          <ScoreCard score={results.operational} />
          <ScoreCard score={results.digital} />
        </div>
        <p className="mt-4 text-xs leading-5 text-primary-foreground/65">
          These are indicative self-assessment scores based only on your answers. They are not
          industry benchmarks, and the two scores are assessed separately.
        </p>

        {results.visibilityGaps.length > 0 ? (
          <section
            aria-labelledby="tracking-heading"
            className="mt-8 rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-8"
          >
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Eye className="size-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h2
                id="tracking-heading"
                className="min-w-0 font-display text-xl font-bold tracking-[-0.015em] text-foreground sm:text-2xl"
              >
                Areas Where Better Tracking Could Help
              </h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-[0.9375rem]">
              Some areas of your clinic's operations or digital presence may not currently be
              measured consistently. Better visibility can help you identify where improvements
              may be useful.
            </p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {results.visibilityGaps.map((gap) => (
                <li
                  key={gap.questionId}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-border bg-surface-subtle px-4 py-3 text-sm font-semibold text-foreground"
                >
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-brand-muted" />
                  <span className="min-w-0">{gap.label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              These areas were not scored and have not lowered either result.
            </p>
          </section>
        ) : null}

        <section
          aria-labelledby="insights-heading"
          className="mt-8 rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-8"
        >
          <h2
            id="insights-heading"
            className="font-display text-xl font-bold tracking-[-0.015em] text-foreground sm:text-2xl"
          >
            What Your Answers Reveal
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Observations based on the answer you chose for each question.
          </p>
          {SECTIONS.map((section) => (
            <div key={section} className="mt-7">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">
                {SECTION_TITLES[section]}
              </h3>
              <ul className="mt-3 grid gap-3">
                {results.insights
                  .filter((insight) => insight.section === section)
                  .map((insight) => (
                    <InsightItem key={insight.questionId} insight={insight} />
                  ))}
              </ul>
            </div>
          ))}
        </section>

        <div className="mt-9 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/clinic-audit"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-muted/60 px-5 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            Review my answers
          </Link>
          <Link
            to="/clinic-audit/report"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 text-sm font-semibold text-cta-foreground shadow-cta transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            Continue to Your Audit Report
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </ClinicAuditShell>
  );
}

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function ScoreCard({ score }: { score: SectionScore }) {
  const headingId = `score-${score.section}`;
  const hasScore = score.score !== null && score.band !== null;
  const filled = hasScore ? (RING_LENGTH * (score.score ?? 0)) / 100 : 0;

  return (
    <section
      aria-labelledby={headingId}
      data-testid={`score-card-${score.section}`}
      className="flex flex-col rounded-3xl border border-brand-muted/30 bg-card p-5 text-center text-card-foreground shadow-audit sm:p-7"
    >
      <h2
        id={headingId}
        className="text-balance font-display text-lg font-bold leading-snug tracking-[-0.01em] text-foreground md:min-h-14"
      >
        {score.title}
      </h2>

      <div className="relative mx-auto mt-5 size-36">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="10"
            className="stroke-muted"
          />
          {hasScore && score.band ? (
            <circle
              cx="60"
              cy="60"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              stroke="currentColor"
              strokeDasharray={`${filled} ${RING_LENGTH}`}
              className={BAND_TEXT[score.band]}
            />
          ) : null}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {hasScore ? (
            <p
              data-testid={`score-value-${score.section}`}
              className="font-display text-4xl font-bold tabular-nums tracking-[-0.03em] text-foreground"
            >
              {score.score}%
            </p>
          ) : (
            <p className="px-6 text-xs font-semibold leading-4 text-muted-foreground">
              No score shown
            </p>
          )}
        </div>
      </div>

      <p className="text-balance mt-5 text-[0.9375rem] font-semibold leading-6 text-foreground">
        <span
          aria-hidden="true"
          className={`mr-2 inline-block size-2.5 rounded-full align-baseline ${score.band ? BAND_BG[score.band] : "bg-muted-foreground/50"}`}
        />
        <span data-testid={`score-label-${score.section}`}>{score.interpretation}</span>
      </p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{score.description}</p>

      {score.coverage === "limited" ? (
        <p className="mt-4 rounded-2xl bg-accent px-4 py-3 text-left text-xs leading-5 text-accent-foreground">
          <span className="font-semibold">Preliminary result – limited assessment coverage.</span>{" "}
          This score is based on only {score.questionsAssessed} of {score.questionsInSection}{" "}
          questions, so treat it as an early indication.
        </p>
      ) : null}
      {score.coverage === "none" ? (
        <p className="mt-4 rounded-2xl bg-accent px-4 py-3 text-left text-xs leading-5 text-accent-foreground">
          Your answers indicate these areas are not currently tracked, which says nothing about
          how well they are working. The tracking areas below are a good place to start.
        </p>
      ) : null}

      <div className="mt-auto pt-5">
        <p
          data-testid={`score-stats-${score.section}`}
          className="border-t border-border pt-4 text-xs font-medium leading-5 text-muted-foreground"
        >
          {hasScore ? `${score.pointsObtained} / ${score.maximumPoints} points · ` : ""}
          {score.questionsAssessed} of {plural(score.questionsInSection, "question")} assessed ·{" "}
          {plural(score.visibilityGaps, "visibility gap")}
        </p>
      </div>
    </section>
  );
}

function InsightItem({ insight }: { insight: AnswerInsight }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3.5 rounded-2xl border border-border bg-surface-subtle px-4 py-3.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-sm font-bold text-accent-foreground ring-1 ring-border"
      >
        {insight.optionId}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">
          {insight.topic}
          <span className="sr-only"> – you answered {insight.optionId}</span>
          {insight.isVisibilityGap ? (
            <span className="ml-2 inline-block rounded-full bg-accent px-2 py-0.5 text-[0.6875rem] font-semibold text-accent-foreground">
              Not scored
            </span>
          ) : null}
        </p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{insight.text}</p>
      </div>
    </li>
  );
}
