import { createFileRoute } from "@tanstack/react-router";
import { ClinicAuditLanguage } from "@/components/clinic-audit-language";

export const Route = createFileRoute("/clinic-audit/language")({
  head: () => ({
    meta: [
      { title: "Choose Your Language | Free Clinic Audit | Chikitra" },
      {
        name: "description",
        content:
          "Take the free Chikitra clinic audit in English, Hindi, Bengali or Assamese. Choose your preferred language to begin.",
      },
      { property: "og:title", content: "Choose Your Language | Free Clinic Audit | Chikitra" },
      {
        property: "og:description",
        content: "Take the free Chikitra clinic audit in English, Hindi, Bengali or Assamese.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClinicAuditLanguage,
});
