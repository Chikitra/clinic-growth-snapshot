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
- Questions and options live only in `src/lib/clinic-audit.ts` (`AUDIT_QUESTIONS`); one generic screen renders them. Why: the questionnaire must stay editable without touching UI.
- Answers are read and written only through `src/lib/clinic-audit-store.ts` (in-memory, mirrored to sessionStorage). Why: the results/scoring stage reads the same store.
- All scoring lives in `src/lib/clinic-audit-scoring.ts`; UI calls `calculateAuditResults(answers)` and never computes scores itself. Per-answer observations and tracking labels live in `src/lib/clinic-audit-insights.ts`, keyed by question id. Why: the report stage reuses the same results object.
- Each question's `section` field (not its position) decides which score it counts towards.
