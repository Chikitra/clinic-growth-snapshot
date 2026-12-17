import { createFileRoute } from "@tanstack/react-router";
import { ClinicAuditResults } from "@/components/clinic-audit-results";

export const Route = createFileRoute("/clinic-audit/results")({
  head: () => ({
    meta: [
      { title: "Your Personalised Clinic Audit Report | Chikitra" },
      {
        name: "description",
        content: "Your personalised Chikitra clinic audit report: scores, strengths and improvement opportunities based on your answers.",
      },
      { property: "og:title", content: "Your Personalised Clinic Audit Report | Chikitra" },
      { property: "og:description", content: "Your personalised Chikitra clinic audit report: scores, strengths and improvement opportunities based on your answers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ClinicAuditResults,
});
