import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, ClipboardList } from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import { isAuditComplete } from "@/lib/clinic-audit";
import { useAuditAnswers } from "@/lib/clinic-audit-store";

export const Route = createFileRoute("/clinic-audit/results")({
  head: () => ({
    meta: [
      { title: "Clinic Audit Complete | Chikitra" },
      {
        name: "description",
        content: "Your free Chikitra clinic audit is complete.",
      },
      { property: "og:title", content: "Clinic Audit Complete | Chikitra" },
      { property: "og:description", content: "Your free Chikitra clinic audit is complete." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ClinicAuditResults,
});

function ClinicAuditResults() {
  const hydrated = useHydrated();
  const answers = useAuditAnswers();
  const complete = isAuditComplete(answers);

  return (
    <ClinicAuditShell ready={hydrated}>
      <div className="relative mx-auto flex w-full max-w-lg flex-1 items-center px-5 py-10 sm:px-6">
        <div className="audit-card-enter min-h-64 w-full rounded-3xl border border-brand-muted/30 bg-card p-8 text-center text-card-foreground shadow-audit sm:p-12">
          {!hydrated ? null : complete ? (
            <>
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <CircleCheck className="size-7" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h1 className="text-balance mt-6 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
                Your clinic audit is complete!
              </h1>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Your responses have been submitted successfully.
              </p>
            </>
          ) : (
            <>
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <ClipboardList className="size-7" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h1 className="text-balance mt-6 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
                Your audit isn't finished yet
              </h1>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Answer all ten questions to complete your free clinic audit.
              </p>
              <Link
                to="/clinic-audit"
                className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 py-3 text-sm font-semibold text-cta-foreground shadow-cta transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Go to the questionnaire
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>
      </div>
    </ClinicAuditShell>
  );
}
