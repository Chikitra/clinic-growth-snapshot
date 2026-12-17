<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Clinic audit questionnaire
- `src/lib/clinic-audit.ts` (`AUDIT_QUESTIONS`) holds only the language-neutral structure: question ids, order and `section`. One generic screen renders them. Why: the questionnaire must stay editable without touching UI.
- Every visitor-facing word of the audit (questions, options, UI labels, results text, per-answer observations, tracking labels) lives only in the translation dictionary `src/lib/clinic-audit-i18n/` (one file per language, typed by `AuditTranslation`, with that language's report wording in `report/<lang>.ts`); components read it through `useAuditTranslation()` and never hold language-specific text. Why: all languages must stay complete and in step; a missing key fails the typecheck. The landing page is outside this and stays English.
- Answers are stored as option ids (A–D), never as text, and the chosen language is stored beside them; both are read and written only through `src/lib/clinic-audit-store.ts` (in-memory, mirrored to sessionStorage). Why: scores must be identical in every language and the results/report stages read the same store.
- All scoring lives in `src/lib/clinic-audit-scoring.ts`; UI calls `calculateAuditResults(answers)` and never computes scores itself. Results are language-neutral (ids, numbers, bands); wording is looked up by question id, section and band. Why: the report stage reuses the same results object in any language.
- Each question's `section` field (not its position) decides which score it counts towards.
- Indic-script typography (font, no letter-spacing, taller headings) is set by the unlayered `[lang=...]` rules at the end of `src/styles.css`, driven by the `lang` attribute `ClinicAuditShell` sets. Why: utilities like `tracking-*` break Devanagari/Bengali text.
- The personalised report is built only by `src/lib/clinic-audit-report.ts` (`generatePersonalisedReport`): ranking, strengths and service mapping are language-neutral and derived from the answers; the page renders that object and never decides content itself. Why: every language must show the same report, and nothing may appear that the answers do not support.
- Chikitra's WhatsApp number lives only in `src/lib/chikitra-contact.ts`. Why: one place to change it.
- Visitor details are written to the Google Sheet only by the server function in `src/lib/clinic-audit-lead.functions.ts` (helper in `.server.ts`, shared validation in `clinic-audit-lead.ts`), as plain text (`valueInputOption=RAW`). When `GOOGLE_SERVICE_ACCOUNT_JSON` is configured, the server writes directly through Google's API for self-hosted deployments such as Vercel; otherwise it uses the Lovable Google Sheets connector gateway. The client sends only the details and answer ids; the server rebuilds the scores and report summary itself with the scoring and report engines. Why: both hosting environments can save, the keys stay on the server, and a visitor's input can never run as a spreadsheet formula or fake a report.
