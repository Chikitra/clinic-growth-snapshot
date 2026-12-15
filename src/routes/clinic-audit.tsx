import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ClipboardCheck } from "lucide-react";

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
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-audit sm:p-12">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <ClipboardCheck className="size-7" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <p className="mt-6 font-display text-xl font-extrabold tracking-[-0.04em] text-primary">
          Chikitra
        </p>
        <h1 className="text-balance mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-foreground">
          Your clinic audit starts here
        </h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          The questionnaire is coming next. Your free assessment will take approximately 2 minutes.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to audit overview
        </Link>
      </div>
    </main>
  );
}
