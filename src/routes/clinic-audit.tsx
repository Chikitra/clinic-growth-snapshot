import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { ChikitraWordmark } from "@/components/chikitra-brand";

export const Route = createFileRoute("/clinic-audit")({
  head: () => ({
    meta: [
      { title: "Your Clinic Audit | Chikitra" },
      {
        name: "description",
        content: "Begin your free Chikitra clinic audit and explore opportunities for improvement.",
      },
      { property: "og:title", content: "Your Clinic Audit | Chikitra" },
      {
        property: "og:description",
        content: "Your free, two-minute clinic audit starts here.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClinicAuditPlaceholder,
});

function ClinicAuditPlaceholder() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-primary px-5 py-12">
      <div aria-hidden="true" className="audit-dots absolute inset-0 opacity-30" />
      <div aria-hidden="true" className="audit-glow absolute inset-0" />
      <div className="relative w-full max-w-lg">
        <div className="mb-7 flex justify-center">
          <ChikitraWordmark />
        </div>
        <div className="rounded-3xl border border-brand-muted/30 bg-card p-8 text-center shadow-audit sm:p-12">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <ClipboardCheck className="size-7" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <h1 className="text-balance mt-6 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
            Your clinic audit starts here
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            The questionnaire is coming next. Your free assessment will take approximately 2 minutes.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 py-3 text-sm font-semibold text-cta-foreground shadow-cta transition-all duration-300 hover:scale-[1.025] hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to audit overview
          </Link>
        </div>
      </div>
    </main>
  );
}
