import { createFileRoute } from "@tanstack/react-router";
import { ChikitraLanding } from "@/components/chikitra-landing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Free Clinic Audit | Chikitra" },
      {
        name: "description",
        content:
          "Discover opportunities to improve patient follow-ups, clinic operations and digital presence with Chikitra's free, two-minute clinic audit.",
      },
      { property: "og:title", content: "Free Clinic Audit | Chikitra" },
      {
        property: "og:description",
        content:
          "A quick, free assessment designed to help your clinic uncover operational and digital growth opportunities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChikitraLanding,
});
