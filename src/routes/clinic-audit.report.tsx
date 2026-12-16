import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText } from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import { useAuditTranslation } from "@/lib/clinic-audit-store";

export const Route = createFileRoute("/clinic-audit/report")({
  head: () => ({
    meta: [
      { title: "Your Clinic Audit Report | Chikitra" },
      { name: "description", content: "Your personalised Chikitra clinic audit report." },
      { property: "og:title", content: "Your Clinic Audit Report | Chikitra" },
      { property: "og:description", content: "Your personalised Chikitra clinic audit report." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ClinicAuditReportPlaceholder,
});

function ClinicAuditReportPlaceholder() {
  const { t } = useAuditTranslation();
  return (
    <ClinicAuditShell ready>
      <div className="relative mx-auto flex w-full max-w-lg flex-1 items-center px-5 py-10 sm:px-6">
        <div className="audit-card-enter w-full rounded-3xl border border-brand-muted/30 bg-card p-8 text-center text-card-foreground shadow-audit sm:p-12">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <FileText className="size-7" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <h1 className="text-balance mt-6 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
            {t.results.reportTitle}
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {t.results.reportText}
          </p>
          <Link
            to="/clinic-audit/results"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 py-3 text-sm font-semibold text-cta-foreground shadow-cta transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t.results.backToResults}
          </Link>
        </div>
      </div>
    </ClinicAuditShell>
  );
}
