import { createServerFn } from "@tanstack/react-start";
import { leadSchema } from "./clinic-audit-lead";
import { appendLeadRow } from "./clinic-audit-lead.server";

/**
 * Saves a visitor's name, phone number, clinic name, ten answers and report
 * summary to the owner's Google Sheet. Public by design (the audit has no sign-in): it only ever adds a
 * row and returns nothing from the sheet.
 */
export const saveClinicLead = createServerFn({ method: "POST" })
  .inputValidator((data) => leadSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    try {
      await appendLeadRow(data);
      return { ok: true };
    } catch (error) {
      console.error("Saving clinic audit details failed:", error);
      return { ok: false };
    }
  });
