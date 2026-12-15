import { createFileRoute } from "@tanstack/react-router";
import { ClinicAuditResults } from "@/components/clinic-audit-results";

export const Route = createFileRoute("/clinic-audit/results")({
  head: () => ({
    meta: [
      { title: "Your Clinic Audit Results | Chikitra" },
      {
        name: "description",
        content: "Your Chikitra clinic audit results: patient management and digital growth readiness.",
      },
      { property: "og:title", content: "Your Clinic Audit Results | Chikitra" },
      { property: "og:description", content: "Your Chikitra clinic audit results: patient management and digital growth readiness." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ClinicAuditResults,
});
