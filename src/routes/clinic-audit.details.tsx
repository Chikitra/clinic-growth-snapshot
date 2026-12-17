import { createFileRoute } from "@tanstack/react-router";
import { ClinicAuditDetails } from "@/components/clinic-audit-details";

export const Route = createFileRoute("/clinic-audit/details")({
  head: () => ({
    meta: [
      { title: "Your Details | Free Clinic Audit | Chikitra" },
      {
        name: "description",
        content: "One last step: tell us your name, phone number and clinic name to see your clinic audit results.",
      },
      { property: "og:title", content: "Your Details | Free Clinic Audit | Chikitra" },
      {
        property: "og:description",
        content: "One last step before your free Chikitra clinic audit results.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ClinicAuditDetails,
});
