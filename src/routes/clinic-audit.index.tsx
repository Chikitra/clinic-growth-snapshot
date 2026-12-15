import { createFileRoute } from "@tanstack/react-router";
import { ClinicAuditQuestionnaire } from "@/components/clinic-audit-questionnaire";

export const Route = createFileRoute("/clinic-audit/")({
  head: () => ({
    meta: [
      { title: "Free Clinic Audit Questionnaire | Chikitra" },
      {
        name: "description",
        content:
          "Answer ten short questions about your clinic's processes and online presence. The free Chikitra clinic audit takes approximately 2 minutes.",
      },
      { property: "og:title", content: "Free Clinic Audit Questionnaire | Chikitra" },
      {
        property: "og:description",
        content: "Ten short questions, one at a time. Your free clinic audit takes about 2 minutes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClinicAuditQuestionnaire,
});
