import { useState } from "react";
import { useHydrated, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Languages } from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import { getTranslation, LANGUAGES, type LanguageCode } from "@/lib/clinic-audit-i18n";
import { setAuditLanguage, useAuditLanguage } from "@/lib/clinic-audit-store";

/** Shown before Question 1: the visitor picks the language for the whole audit. */
export function ClinicAuditLanguage() {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const saved = useAuditLanguage();
  const [picked, setPicked] = useState<LanguageCode | null>(null);
  const selected = picked ?? saved;
  // The screen speaks the highlighted language so the visitor can read the button.
  const t = getTranslation(selected);
  const headingId = "language-heading";

  function handleContinue() {
    if (!selected) return;
    setAuditLanguage(selected);
    void navigate({ to: "/clinic-audit" });
  }

  return (
    <ClinicAuditShell ready={hydrated} language={selected ?? "en"} languageSwitch={false}>
      <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-8 sm:px-6 sm:py-12">
        <section className="audit-copy-enter rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-9">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Languages className="size-6" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <h1
            id={headingId}
            className="text-balance mt-5 font-display text-2xl font-bold leading-snug tracking-[-0.02em] text-foreground sm:text-3xl"
          >
            {t.ui.chooseLanguageTitle}
          </h1>
          <p className="mt-3 text-[0.9375rem] leading-7 text-muted-foreground sm:text-base">
            {t.ui.chooseLanguageText}
          </p>

          <div
            role="radiogroup"
            aria-labelledby={headingId}
            className="mt-6 grid grid-cols-2 gap-3 sm:gap-4"
          >
            {LANGUAGES.map((item) => {
              const isSelected = selected === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  data-testid={`language-${item.code}`}
                  onClick={() => setPicked(item.code)}
                  className={`relative flex min-h-28 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-3 py-5 text-center transition-all duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                    isSelected
                      ? "border-cta bg-cta text-cta-foreground shadow-cta"
                      : "border-border bg-surface-subtle text-foreground hover:border-brand-muted hover:bg-accent"
                  }`}
                >
                  <span lang={item.code} className="font-display text-2xl font-bold leading-normal">
                    {item.nativeName}
                  </span>
                  {item.code === "en" ? null : (
                    <span
                      lang="en"
                      className={`text-sm font-medium ${isSelected ? "text-cta-foreground/80" : "text-muted-foreground"}`}
                    >
                      ({item.englishName})
                    </span>
                  )}
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className={`absolute right-3 top-3 size-5 transition-opacity duration-200 ${isSelected ? "opacity-100" : "opacity-0"}`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={!hydrated || !selected}
            className="mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 text-base font-semibold text-cta-foreground shadow-cta transition-all duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:bg-cta"
          >
            {t.ui.continue}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
          {selected ? null : (
            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
              {t.ui.selectLanguageHint}
            </p>
          )}
        </section>
      </div>
    </ClinicAuditShell>
  );
}
