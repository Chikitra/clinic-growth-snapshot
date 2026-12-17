import { useEffect, useMemo } from "react";
import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Eye,
  HeartHandshake,
  MessageCircle,
} from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import {
  calculateAuditResults,
  getScoreInterpretation,
  type AnswerInsight,
  type ScoreBand,
  type SectionScore,
} from "@/lib/clinic-audit-scoring";
import { fill, type AuditTranslation, type LanguageCode } from "@/lib/clinic-audit-i18n";
import {
  formatCompletionDate,
  generatePersonalisedReport,
  type ReportOpportunity,
  type ReportStrength,
} from "@/lib/clinic-audit-report";
import {
  markAuditCompleted,
  useAuditAnswers,
  useAuditCompletedAt,
  useAuditContact,
  useAuditTranslation,
} from "@/lib/clinic-audit-store";
import type { AuditSection } from "@/lib/clinic-audit";
import { CHIKITRA_CALENDLY_URL } from "@/lib/chikitra-contact";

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

export function ClinicAuditResults() {
  const hydrated = useHydrated();
  const answers = useAuditAnswers();
  const { t, language } = useAuditTranslation();
  const r = t.results;
  const results = useMemo(() => calculateAuditResults(answers), [answers]);
  const completedAt = useAuditCompletedAt();
  const contact = useAuditContact();
  const navigate = useNavigate();
  const needsDetails = hydrated && results.isComplete && contact === null;
  const report = useMemo(
    () => generatePersonalisedReport(answers, results, language, completedAt, contact?.clinicName ?? null),
    [answers, results, language, completedAt, contact],
  );
  const p = t.report.ui;
  const completedLabel = formatCompletionDate(completedAt, language);

  // A finished audit opened without a recorded time (an older visit) gets one now.
  useEffect(() => {
    if (hydrated && results.isComplete && contact !== null && completedAt === null) {
      markAuditCompleted();
    }
  }, [hydrated, results.isComplete, contact, completedAt]);

  // The report is shown only after the visitor's details screen.
  useEffect(() => {
    if (needsDetails) void navigate({ to: "/clinic-audit/details", replace: true });
  }, [needsDetails, navigate]);

  if (needsDetails) {
    return (
      <ClinicAuditShell ready={false}>
        <p role="status" className="relative px-5 py-16 text-center text-sm text-primary-foreground/70">
          {t.ui.loading}
        </p>
      </ClinicAuditShell>
    );
  }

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
                  {r.notFinishedTitle}
                </h1>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {r.notFinishedText}
                </p>
                <Link
                  to="/clinic-audit"
                  className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 py-3 text-sm font-semibold text-cta-foreground shadow-cta transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {r.goToQuestionnaire}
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
            {r.auditComplete}
          </p>
          <h1 className="text-balance mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.025em] text-primary-foreground sm:text-4xl">
            {r.title}
          </h1>
          {report.clinicName ? (
            <p
              data-testid="clinic-name"
              className="mt-3 break-words font-display text-xl font-bold text-brand-bright sm:text-2xl"
            >
              {report.clinicName}
            </p>
          ) : null}
          <p className="mt-4 text-[0.9375rem] leading-7 text-primary-foreground/80 sm:text-base">
            {r.intro}
          </p>
          {completedLabel ? (
            <p
              data-testid="completed-on"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-muted/40 px-3.5 py-1.5 text-xs font-semibold text-primary-foreground/85"
            >
              <CalendarCheck className="size-3.5 shrink-0 text-brand-bright" aria-hidden="true" />
              {fill(p.completedOn, { date: completedLabel })}
            </p>
          ) : null}
        </header>

        <section
          aria-label={p.consultationLabel}
          data-testid="top-consultation-ctas"
          className="mt-7 rounded-3xl border border-brand-muted/50 bg-primary-hover p-5 shadow-audit sm:p-6"
        >
          <div className="grid gap-3 sm:grid-cols-2">
              <a
                href={CHIKITRA_CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="calendar-cta"
                className="consultation-calendar inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full border px-6 py-3 text-center text-base font-bold transition-[filter,box-shadow] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                <CalendarCheck className="size-5 shrink-0" aria-hidden="true" />
                {p.calendarButton}
              </a>
            {report.whatsappUrl ? (
              <a
                href={report.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="top-whatsapp-cta"
                className="consultation-chat inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full border px-6 py-3 text-center text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                <MessageCircle className="size-4.5 shrink-0" aria-hidden="true" />
                {p.chatButton}
              </a>
            ) : null}
          </div>
        </section>

        <div className="audit-card-enter mt-8 grid gap-5 md:grid-cols-2">
          <ScoreCard score={report.operational} t={t} language={language} />
          <ScoreCard score={report.digital} t={t} language={language} />
        </div>
        <p className="mt-4 text-xs leading-5 text-primary-foreground/65">{r.disclaimer}</p>

        <section
          aria-labelledby="strengths-heading"
          data-testid="strengths"
          className="mt-8 rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-8"
        >
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-score-strong/15 text-score-strong">
              <CheckCircle2 className="size-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <h2
              id="strengths-heading"
              className="min-w-0 font-display text-xl font-bold tracking-[-0.015em] text-foreground sm:text-2xl"
            >
              {p.strengthsTitle}
            </h2>
          </div>
          {report.strengths.length > 0 ? (
            <>
              <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-[0.9375rem]">
                {p.strengthsText}
              </p>
              <ul className="mt-5 grid gap-3">
                {report.strengths.map((strength) => (
                  <StrengthItem key={strength.questionId} strength={strength} t={t} />
                ))}
              </ul>
            </>
          ) : (
            <p
              data-testid="no-strengths"
              className="mt-4 text-sm leading-6 text-muted-foreground sm:text-[0.9375rem]"
            >
              {p.noStrengths}
            </p>
          )}
        </section>

        {report.allStrong ? (
          <section
            aria-labelledby="opportunities-heading"
            data-testid="all-strong"
            className="mt-8 rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-8"
          >
            <h2
              id="opportunities-heading"
              className="font-display text-xl font-bold tracking-[-0.015em] text-foreground sm:text-2xl"
            >
              {p.allStrongTitle}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-[0.9375rem]">
              {p.allStrongText}
            </p>
            <h3 className="mt-6 text-sm font-semibold text-foreground">{p.keepImprovingTitle}</h3>
            <ul className="mt-3 grid gap-2.5">
              {p.keepImproving.map((idea) => (
                <li
                  key={idea}
                  className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm leading-6 text-muted-foreground"
                >
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-score-good" />
                  <span className="min-w-0">{idea}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section aria-labelledby="opportunities-heading" className="mt-12">
            <h2
              id="opportunities-heading"
              className="text-balance font-display text-2xl font-bold tracking-[-0.02em] text-primary-foreground sm:text-3xl"
            >
              {report.opportunities.length === 3 ? p.opportunitiesTitleTop : p.opportunitiesTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-[0.9375rem] leading-7 text-primary-foreground/80">
              {p.opportunitiesText}
            </p>
            <div className="mt-6 grid gap-5">
              {report.opportunities.map((opportunity) => (
                <OpportunityCard key={opportunity.questionId} opportunity={opportunity} t={t} />
              ))}
            </div>
          </section>
        )}

        {report.visibilityGaps.length > 0 ? (
          <section
            aria-labelledby="tracking-heading"
            className="mt-8 rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-8"
          >
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Eye className="size-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h2
                id="tracking-heading"
                className="min-w-0 font-display text-xl font-bold tracking-[-0.015em] text-foreground sm:text-2xl"
              >
                {r.trackingTitle}
              </h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-[0.9375rem]">
              {r.trackingText}
            </p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {report.visibilityGaps.map((gap) => (
                <li
                  key={gap.questionId}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-border bg-surface-subtle px-4 py-3 text-sm font-semibold text-foreground"
                >
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-muted-foreground/60" />
                  <span className="min-w-0">{t.questions[gap.questionId].gapLabel}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">{r.trackingNote}</p>
          </section>
        ) : null}

        <section
          aria-labelledby="help-heading"
          data-testid="chikitra-help"
          className="mt-8 rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-8"
        >
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <HeartHandshake className="size-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h2
              id="help-heading"
              className="min-w-0 font-display text-xl font-bold tracking-[-0.015em] text-foreground sm:text-2xl"
            >
              {p.helpTitle}
            </h2>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-[0.9375rem]">
            {p.helpText}
          </p>
          {report.recommendedServices.length > 0 ? (
            <>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {report.recommendedServices.map((service) => (
                  <li
                    key={service.id}
                    data-testid="recommended-service"
                    data-service={service.id}
                    className="rounded-2xl border border-border bg-surface-subtle px-4 py-3.5"
                  >
                    <p className="text-sm font-semibold leading-6 text-foreground">{service.name}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {service.description}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">{p.helpNote}</p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-[0.9375rem]">
              {p.helpNone}
            </p>
          )}
        </section>

        <details className="group mt-8 rounded-3xl border border-brand-muted/30 bg-card text-card-foreground shadow-audit">
          <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl p-5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:px-8 sm:py-6 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold tracking-[-0.015em] text-foreground sm:text-xl">
                {r.insightsTitle}
              </span>
              <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                {r.insightsIntro}
              </span>
            </span>
            <ChevronDown
              className="size-5 shrink-0 text-accent-foreground transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="px-5 pb-5 sm:px-8 sm:pb-8">
            {SECTIONS.map((section) => (
              <div key={section} className="mt-5 first:mt-0">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">
                  {r.sections[section]}
                </h3>
                <ul className="mt-3 grid gap-3">
                  {results.insights
                    .filter((insight) => insight.section === section)
                    .map((insight) => (
                      <InsightItem key={insight.questionId} insight={insight} t={t} />
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </details>

        <section
          aria-labelledby="cta-heading"
          className="mt-10 rounded-3xl border border-brand-muted/50 bg-primary-hover px-5 py-8 text-center shadow-audit sm:px-10 sm:py-11"
        >
          <h2
            id="cta-heading"
            className="text-balance font-display text-2xl font-bold tracking-[-0.02em] text-primary-foreground sm:text-3xl"
          >
            {report.allStrong ? p.ctaTitleStrong : p.ctaTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[0.9375rem] leading-7 text-primary-foreground/85">
            {p.ctaText}
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            {report.whatsappUrl ? (
              <a
                href={report.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-cta"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-brand-muted/60 bg-cta px-6 py-3 text-center text-sm font-semibold text-cta-foreground shadow-cta transition-colors duration-200 hover:bg-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageCircle className="size-4.5 shrink-0" aria-hidden="true" />
                {p.ctaButton}
              </a>
            ) : null}
            <Link
              to="/clinic-audit"
              data-testid="review-answers"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-muted/60 px-6 py-3 text-center text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {r.reviewAnswers}
            </Link>
          </div>
          {report.whatsappUrl ? (
            <p className="mt-4 text-xs leading-5 text-primary-foreground/65">{p.ctaNote}</p>
          ) : null}
        </section>
      </div>
    </ClinicAuditShell>
  );
}

function StrengthItem({ strength, t }: { strength: ReportStrength; t: AuditTranslation }) {
  const established = strength.kind === "established";
  return (
    <li
      data-testid="strength"
      data-kind={strength.kind}
      className="rounded-2xl border border-border bg-surface-subtle px-4 py-3.5"
    >
      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-semibold text-foreground ${established ? "bg-score-strong/15" : "bg-score-good/15"}`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${established ? "bg-score-strong" : "bg-score-good"}`}
          />
          {established ? t.report.ui.established : t.report.ui.foundation}
        </span>
        <span className="text-sm font-semibold text-foreground">{strength.topic}</span>
      </p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{strength.text}</p>
    </li>
  );
}

function OpportunityCard({
  opportunity,
  t,
}: {
  opportunity: ReportOpportunity;
  t: AuditTranslation;
}) {
  const p = t.report.ui;
  const isGap = opportunity.kind === "visibility";
  const label = "text-xs font-semibold text-accent-foreground";
  return (
    <article
      data-testid="opportunity"
      data-kind={opportunity.kind}
      data-question={opportunity.questionId}
      className="rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-8"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
        <span
          aria-hidden="true"
          className={`flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-bold text-foreground ${isGap ? "bg-muted" : "bg-score-fair/25"}`}
        >
          {opportunity.rank}
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[0.6875rem] font-semibold">
            <span className="rounded-full border border-border px-2.5 py-0.5 text-muted-foreground">
              {fill(p.priority, { number: opportunity.rank })}
            </span>
            <span
              data-testid="opportunity-badge"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-foreground ${isGap ? "bg-muted" : "bg-score-fair/20"}`}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${isGap ? "bg-muted-foreground/60" : "bg-score-fair"}`}
              />
              {isGap ? p.visibilityBadge : p.improvementBadge}
            </span>
          </p>
          <h3 className="text-balance mt-2.5 font-display text-xl font-bold leading-snug tracking-[-0.015em] text-foreground sm:text-2xl">
            {opportunity.title}
          </h3>
          <p className="mt-1 text-sm font-medium text-muted-foreground">{opportunity.topic}</p>
        </div>
      </div>

      {isGap ? (
        <p className="mt-4 rounded-2xl bg-muted px-4 py-3 text-xs leading-5 text-muted-foreground">
          {p.visibilityNote}
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface-subtle p-4">
          <h4 className={label}>{p.answerIndicates}</h4>
          <p className="mt-2 text-sm leading-6 text-foreground">{opportunity.observation}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface-subtle p-4">
          <h4 className={label}>{p.whyMatters}</h4>
          <p className="mt-2 text-sm leading-6 text-foreground">{opportunity.whyItMatters}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-accent p-4">
        <h4 className={label}>{p.betterProcess}</h4>
        <ol className="mt-3 grid gap-2.5">
          {opportunity.betterProcess.map((step, index) => (
            <li key={step} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm leading-6 text-foreground">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-cta text-xs font-bold text-cta-foreground"
              >
                {index + 1}
              </span>
              <span className="min-w-0">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h4 className={label}>{p.chikitraSolution}</h4>
        <ul className="mt-3 grid gap-3">
          {opportunity.services.map((service) => (
            <li key={service.id} data-testid="opportunity-service" data-service={service.id}>
              <p className="text-sm font-semibold leading-6 text-foreground">{service.name}</p>
              <p className="text-sm leading-6 text-muted-foreground">{service.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function ScoreCard({
  score,
  t,
  language,
}: {
  score: SectionScore;
  t: AuditTranslation;
  language: LanguageCode;
}) {
  const r = t.results;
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
        {r.sections[score.section]}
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
              {r.noScoreShown}
            </p>
          )}
        </div>
      </div>

      <p className="text-balance mt-5 text-[0.9375rem] font-semibold leading-6 text-foreground">
        <span
          aria-hidden="true"
          className={`mr-2 inline-block size-2.5 rounded-full align-baseline ${score.band ? BAND_BG[score.band] : "bg-muted-foreground/50"}`}
        />
        <span data-testid={`score-label-${score.section}`}>{getScoreInterpretation(score.percentage, score.section, language)}</span>
      </p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{score.band ? r.descriptions[score.section][score.band] : r.noScoreDescription}</p>

      {score.coverage === "limited" ? (
        <p className="mt-4 rounded-2xl bg-accent px-4 py-3 text-left text-xs leading-5 text-accent-foreground">
          <span className="font-semibold">{r.preliminaryTitle}</span>{" "}
          {fill(r.preliminaryText, {
            assessed: score.questionsAssessed,
            total: score.questionsInSection,
          })}
        </p>
      ) : null}
      {score.coverage === "none" ? (
        <p className="mt-4 rounded-2xl bg-accent px-4 py-3 text-left text-xs leading-5 text-accent-foreground">
          {r.noCoverageNote}
        </p>
      ) : null}

      <div className="mt-auto pt-5">
        <p
          data-testid={`score-stats-${score.section}`}
          className="border-t border-border pt-4 text-xs font-medium leading-5 text-muted-foreground"
        >
          {hasScore
            ? `${fill(r.statsPoints, { obtained: score.pointsObtained, max: score.maximumPoints })} · `
            : ""}
          {fill(r.statsAssessed, {
            assessed: score.questionsAssessed,
            total: score.questionsInSection,
          })}{" "}
          ·{" "}
          {fill(score.visibilityGaps === 1 ? r.statsGapsOne : r.statsGapsOther, {
            count: score.visibilityGaps,
          })}
        </p>
      </div>
    </section>
  );
}

function InsightItem({ insight, t }: { insight: AnswerInsight; t: AuditTranslation }) {
  const text = t.questions[insight.questionId];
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
          {text.topic}
          <span className="sr-only"> – {fill(t.results.youAnswered, { option: insight.optionId })}</span>
          {insight.isVisibilityGap ? (
            <span className="ml-2 inline-block rounded-full bg-accent px-2 py-0.5 text-[0.6875rem] font-semibold text-accent-foreground">
              {t.results.notScored}
            </span>
          ) : null}
        </p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{text.insights[insight.optionId]}</p>
      </div>
    </li>
  );
}
