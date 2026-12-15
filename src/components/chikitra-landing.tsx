import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock3,
  Globe2,
  HeartHandshake,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UsersRound,
  Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const benefits: Array<{ icon: LucideIcon; text: string }> = [
  {
    icon: CalendarCheck2,
    text: "Identify patient follow-up gaps.",
  },
  {
    icon: Workflow,
    text: "Discover opportunities to reduce repetitive administrative work.",
  },
  {
    icon: Globe2,
    text: "Explore ways to attract and engage more patients digitally.",
  },
];

const auditAreas: Array<{
  icon: LucideIcon;
  title: string;
  description: string;
}> = [
  {
    icon: UsersRound,
    title: "Patient Management",
    description: "Follow-ups & patient experience",
  },
  {
    icon: Workflow,
    title: "Operational Efficiency",
    description: "Daily workflows & admin tasks",
  },
  {
    icon: Globe2,
    title: "Digital Presence",
    description: "Online discovery & engagement",
  },
  {
    icon: BarChart3,
    title: "Growth Opportunities",
    description: "Practical areas to strengthen",
  },
];

const assurances: Array<{ icon: LucideIcon; text: string }> = [
  { icon: ShieldCheck, text: "No payment required" },
  { icon: Clock3, text: "Takes approximately 2 minutes" },
  { icon: Stethoscope, text: "Designed for clinic owners and healthcare professionals" },
];

function Wordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Chikitra home"
      className={`inline-flex items-center gap-2.5 font-display text-[1.45rem] font-extrabold tracking-[-0.045em] ${
        inverse ? "text-primary-foreground" : "text-primary"
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative flex size-8 items-center justify-center rounded-[10px] ${
          inverse ? "bg-primary-foreground/10" : "bg-accent"
        }`}
      >
        <PlusMark inverse={inverse} />
      </span>
      Chikitra
    </Link>
  );
}

function PlusMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={inverse ? "text-brand-bright" : "text-brand-muted"}
    >
      <path
        d="M7.25 2.5h3.5v4.75h4.75v3.5h-4.75v4.75h-3.5v-4.75H2.5v-3.5h4.75V2.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function AuditButton({ closing = false }: { closing?: boolean }) {
  return (
    <Link
      to="/clinic-audit"
      className={`group inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-xl px-6 py-4 text-center font-display text-[0.95rem] font-bold transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 sm:w-auto ${
        closing
          ? "bg-primary-foreground text-primary shadow-cta hover:bg-surface-subtle focus-visible:ring-offset-primary"
          : "bg-primary text-primary-foreground shadow-cta hover:bg-navy-soft"
      }`}
    >
      {closing ? "Start Your Free Clinic Audit" : "Start Free Audit"}
      <ArrowRight
        className="size-[1.1rem] shrink-0 transition-transform duration-200 group-hover:translate-x-1"
        strokeWidth={2.25}
        aria-hidden="true"
      />
    </Link>
  );
}

function AuditPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[31rem] lg:mx-0 lg:ml-auto">
      <div
        aria-hidden="true"
        className="audit-grid absolute -inset-5 rounded-[2rem] bg-primary sm:-inset-7"
      />
      <div
        aria-hidden="true"
        className="audit-glow absolute -inset-5 rounded-[2rem] sm:-inset-7"
      />
      <div className="audit-card-enter relative overflow-hidden rounded-[1.4rem] border border-border/70 bg-card shadow-audit">
        <div className="flex items-center justify-between border-b border-border/80 px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <ListChecks className="size-[1.1rem]" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-foreground">Clinic audit</p>
              <p className="text-[0.68rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Assessment preview
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-semibold text-secondary-foreground">
            <span className="size-1.5 rounded-full bg-brand-muted" />
            Free
          </span>
        </div>

        <div className="px-5 py-6 sm:px-7 sm:py-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-muted">
                A clearer view of your clinic
              </p>
              <h2 className="font-display text-[1.35rem] font-extrabold tracking-[-0.035em] text-foreground sm:text-2xl">
                Your Clinic Health Check
              </h2>
            </div>
            <span className="mt-1 hidden size-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-brand-muted sm:flex">
              <HeartHandshake className="size-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-5 rounded-xl bg-surface-subtle p-3.5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Your assessment</span>
              <span>4 areas to explore</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {auditAreas.map((area) => (
                <span key={area.title} className="h-1.5 rounded-full bg-brand-muted/35" />
              ))}
            </div>
          </div>

          <div className="mt-3 divide-y divide-border/80">
            {auditAreas.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-3.5 py-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-surface text-brand-muted">
                  <Icon className="size-[1.15rem]" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[0.82rem] font-bold text-foreground sm:text-sm">
                    {title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{description}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 text-[0.65rem] font-semibold text-brand-muted sm:text-xs">
                  <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  Included
                </span>
              </div>
            ))}
          </div>

          <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-dashed border-brand-muted/30 bg-accent/45 px-3.5 py-3">
            <Sparkles className="size-4 shrink-0 text-brand-muted" aria-hidden="true" />
            <p className="text-xs leading-5 text-secondary-foreground">
              Answer a few questions to uncover your clinic&apos;s opportunities.
            </p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 flex items-center gap-2.5 rounded-xl border border-border/70 bg-card px-4 py-3 shadow-audit sm:-left-8">
        <span className="flex size-8 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Clock3 className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-xs font-bold text-foreground">Quick & simple</p>
          <p className="text-[0.68rem] text-muted-foreground">About 2 minutes</p>
        </div>
      </div>
    </div>
  );
}

export function ChikitraLanding() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <header className="border-b border-border/60 bg-background/95">
        <div className="mx-auto flex h-[4.75rem] max-w-[76rem] items-center justify-between px-5 sm:px-8 lg:px-10">
          <Wordmark />
          <div className="flex items-center gap-2.5 text-right">
            <span className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
            <p className="max-w-28 text-[0.68rem] font-semibold leading-4 text-muted-foreground sm:max-w-none sm:text-xs">
              Clinic Growth <span className="text-brand-muted">&</span> Operations
            </p>
          </div>
        </div>
      </header>

      <main>
        <section className="relative px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-10 lg:pb-24 lg:pt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 -z-0 h-72 w-72 rounded-full bg-accent/35 blur-3xl"
          />
          <div className="relative mx-auto grid max-w-[76rem] items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
            <div className="audit-copy-enter max-w-[39rem]">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-muted/20 bg-accent/65 px-3.5 py-2 text-[0.68rem] font-bold tracking-[0.15em] text-accent-foreground">
                <CheckCircle2 className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
                FREE CLINIC AUDIT
              </div>

              <h1 className="text-balance mt-6 font-display text-[2.35rem] font-extrabold leading-[1.12] tracking-[-0.048em] text-primary sm:text-[3.15rem] lg:text-[3.5rem]">
                Is Your Clinic Running as Efficiently as It Could?
              </h1>
              <p className="mt-5 max-w-[36rem] text-[1rem] leading-7 text-muted-foreground sm:text-[1.08rem] sm:leading-8">
                Discover opportunities to improve patient follow-ups, streamline daily clinic
                operations and strengthen your online presence — with a quick assessment designed
                for clinics like yours.
              </p>

              <ul className="mt-7 space-y-3.5">
                {benefits.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Icon className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="text-sm leading-6 text-foreground/85 sm:text-[0.94rem]">
                      {text}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <AuditButton />
                <p className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground sm:text-[0.8rem]">
                  <span>Free</span>
                  <span aria-hidden="true" className="text-brand-muted">•</span>
                  <span>Approximately 2 minutes</span>
                  <span aria-hidden="true" className="text-brand-muted">•</span>
                  <span>No obligation</span>
                </p>
              </div>
            </div>

            <div className="px-1 pb-4 pt-1 sm:px-5 lg:px-0 lg:pb-0">
              <AuditPreview />
            </div>
          </div>
        </section>

        <section aria-label="Audit assurances" className="px-5 sm:px-8 lg:px-10">
          <div className="mx-auto grid max-w-[76rem] overflow-hidden rounded-2xl border border-border/80 bg-card sm:grid-cols-3">
            {assurances.map(({ icon: Icon, text }, index) => (
              <div
                key={text}
                className={`flex items-center justify-center gap-3 px-5 py-5 text-center sm:min-h-24 sm:px-6 ${
                  index > 0 ? "border-t border-border/80 sm:border-l sm:border-t-0" : ""
                }`}
              >
                <Icon className="size-5 shrink-0 text-brand-muted" strokeWidth={1.8} aria-hidden="true" />
                <p className="max-w-64 text-left text-[0.8rem] font-medium leading-5 text-foreground/80 sm:text-sm">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="relative mx-auto max-w-[76rem] overflow-hidden rounded-[1.75rem] bg-primary px-6 py-11 text-center sm:px-12 sm:py-14">
            <div aria-hidden="true" className="audit-glow absolute inset-0 opacity-70" />
            <div
              aria-hidden="true"
              className="audit-grid absolute inset-0 opacity-50 [mask-image:linear-gradient(to_right,transparent,black,transparent)]"
            />
            <div className="relative mx-auto max-w-3xl">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary-foreground/10 text-brand-bright">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-balance mt-5 font-display text-[1.7rem] font-extrabold leading-[1.25] tracking-[-0.035em] text-primary-foreground sm:text-[2.15rem]">
                Small improvements can make a meaningful difference to how your clinic operates.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-primary-foreground/70 sm:text-base sm:leading-7">
                Take the first step towards discovering opportunities for a more organised,
                efficient and digitally connected clinic.
              </p>
              <div className="mt-7 flex justify-center">
                <AuditButton closing />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 px-5 py-7 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[76rem] flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <Wordmark />
          <p className="text-xs leading-5 text-muted-foreground">
            A simple first step towards a better-run clinic.
          </p>
        </div>
      </footer>
    </div>
  );
}
