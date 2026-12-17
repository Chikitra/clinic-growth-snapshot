import { createFileRoute, redirect } from "@tanstack/react-router";

/** The personalised report now lives on the results page; old links land there. */
export const Route = createFileRoute("/clinic-audit/report")({
  beforeLoad: () => {
    throw redirect({ to: "/clinic-audit/results", replace: true });
  },
});
