import { useEffect, type ReactNode } from "react";
import { useHydrated } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { ChikitraWordmark } from "@/components/chikitra-brand";
import {
  getTranslation,
  isLanguageCode,
  LANGUAGES,
  type LanguageCode,
} from "@/lib/clinic-audit-i18n";
import { setAuditLanguage, useAuditTranslation } from "@/lib/clinic-audit-store";

/**
 * Shared backdrop and header for every clinic audit screen. It sets the
 * language of the screen and offers the language switcher. The wording is
 * only shown once the visitor's saved language is known, so a Hindi, Bengali
 * or Assamese visitor never sees a flash of English.
 */
export function ClinicAuditShell({
  children,
  ready,
  wide,
  language: languageOverride,
  languageSwitch = true,
}: {
  children: ReactNode;
  ready?: boolean;
  wide?: boolean;
  /** Show the screen in this language instead of the saved one. */
  language?: LanguageCode;
  languageSwitch?: boolean;
}) {
  const hydrated = useHydrated();
  const stored = useAuditTranslation();
  const language = languageOverride ?? stored.language;
  const t = getTranslation(language);

  useEffect(() => {
    document.documentElement.lang = language;
    return () => {
      document.documentElement.lang = "en";
    };
  }, [language]);

  return (
    <main
      lang={language}
      data-ready={ready ? "true" : "false"}
      className="relative flex min-h-dvh flex-col audit-backdrop text-primary-foreground"
    >
      <div aria-hidden="true" className="audit-dots pointer-events-none absolute inset-0 opacity-20" />
      <div aria-hidden="true" className="audit-glow pointer-events-none absolute inset-0" />
      <header
        className={`relative mx-auto grid w-full ${wide ? "max-w-4xl" : "max-w-2xl"} grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 pt-5 sm:px-6 sm:pt-7`}
      >
        <ChikitraWordmark />
        <div
          className={`flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-2.5 ${hydrated ? "" : "invisible"}`}
        >
          <span className="shrink-0 rounded-full border border-brand-muted/40 px-3 py-1 text-[0.6875rem] font-semibold tracking-[0.14em] text-brand-bright">
            {t.ui.headerBadge}
          </span>
          {languageSwitch ? (
            <label className="relative inline-flex shrink-0 items-center rounded-full border border-brand-muted/40 text-xs font-semibold text-primary-foreground transition-colors duration-200 focus-within:ring-2 focus-within:ring-ring hover:bg-primary-hover">
              <span className="pl-3 text-primary-foreground/70">{t.ui.languageLabel}:</span>
              <select
                data-testid="language-switch"
                value={language}
                onChange={(event) => {
                  if (isLanguageCode(event.target.value)) setAuditLanguage(event.target.value);
                }}
                className="min-h-9 cursor-pointer appearance-none rounded-full bg-transparent py-1.5 pl-1.5 pr-8 font-semibold text-primary-foreground focus-visible:outline-hidden"
              >
                {LANGUAGES.map((item) => (
                  <option
                    key={item.code}
                    value={item.code}
                    lang={item.code}
                    className="bg-card text-foreground"
                  >
                    {item.nativeName}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 size-3.5 text-brand-bright"
              />
            </label>
          ) : null}
        </div>
      </header>
      <div className={hydrated ? "contents" : "invisible contents"}>{children}</div>
    </main>
  );
}
