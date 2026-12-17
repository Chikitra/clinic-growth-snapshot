import { createFileRoute } from "@tanstack/react-router";
import { leadSchema } from "@/lib/clinic-audit-lead";

const MAX_BODY_LENGTH = 10_000;

/**
 * Emails one completed clinic audit to the Chikitra team through Resend.
 * Public by design (the audit has no sign-in): it accepts only a validated
 * submission, sends to the fixed recipient configured on the server, and
 * returns nothing but whether Resend accepted the email.
 */
export const Route = createFileRoute("/api/send-audit-email")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let payload: unknown;
        try {
          const raw = await request.text();
          if (raw.length > MAX_BODY_LENGTH) return Response.json({ ok: false }, { status: 413 });
          payload = JSON.parse(raw);
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        const parsed = leadSchema.safeParse(payload);
        if (!parsed.success) return Response.json({ ok: false }, { status: 400 });

        try {
          const { sendAuditEmail } = await import("@/lib/clinic-audit-email.server");
          await sendAuditEmail(parsed.data);
          return Response.json({ ok: true });
        } catch (error) {
          // The reason stays in the server log; the visitor only learns that it failed.
          console.error("Sending the clinic audit email failed:", error instanceof Error ? error.message : error);
          return Response.json({ ok: false }, { status: 502 });
        }
      },
    },
  },
});
