# Roadmap

## Multilingual clinic audit (English, Hindi, Bengali, Assamese) — paused, not live
Work in progress is parked in `.lovable/wip/multilingual/` (not part of the app). The app itself is unchanged.

Done (parked):
- Translation dictionary structure (`clinic-audit-i18n/types.ts`, `index.ts`) with complete English and Hindi wording (`en.ts`, `hi.ts`).
- Language-neutral `clinic-audit.ts`, `clinic-audit-scoring.ts` and a `clinic-audit-store.ts` that saves `{ language, answers }`.

Still to do:
- Bengali (`bn.ts`) and Assamese (`as.ts`) wording.
- Move the parked files into `src/lib`, delete `src/lib/clinic-audit-insights.ts`, update the questionnaire, results, report and shell screens to read wording from the dictionary.
- Language selection screen at `/clinic-audit/language`; landing buttons go there; language switcher in the audit header.
- Noto Sans Devanagari / Noto Sans Bengali fonts and line-height rules per language.
- Update tests and AGENTS.md rules; check all four languages in the browser on mobile and desktop.
