import { useEffect, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, UserRound } from "lucide-react";
import { ClinicAuditShell } from "@/components/clinic-audit-shell";
import { isAuditComplete } from "@/lib/clinic-audit";
import {
  CONTACT_LIMITS,
  DEFAULT_COUNTRY_CODE,
  limitPhoneInput,
  phoneDigitLimit,
  leadSignature,
  validateContact,
  type AuditContact,
  type ContactField,
} from "@/lib/clinic-audit-lead";
import {
  markAuditCompleted,
  setAuditContact,
  useAuditAnswers,
  useAuditContact,
  useAuditSavedSignature,
  useAuditTranslation,
} from "@/lib/clinic-audit-store";

const EMPTY: AuditContact = { name: "", phone: "", clinicName: "", countryCode: DEFAULT_COUNTRY_CODE };

/**
 * Shown after the last question: the visitor gives their name, phone number
 * and clinic name, which are emailed with their answers and report to the
 * Chikitra team before the results open.
 */
export function ClinicAuditDetails() {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const answers = useAuditAnswers();
  const saved = useAuditContact();
  const savedSignature = useAuditSavedSignature();
  const { t, language, hasChosenLanguage } = useAuditTranslation();
  const d = t.details;
  const [draft, setDraft] = useState<AuditContact | null>(null);
  const [invalid, setInvalid] = useState<readonly ContactField[]>([]);
  const form = draft ?? saved ?? EMPTY;

  const mutation = useMutation({
    mutationFn: async (contact: AuditContact) => {
      // Only the details and answer ids are sent; the server builds the email itself.
      const response = await fetch("/api/send-audit-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, language, answers }),
      });
      const result: unknown = response.ok ? await response.json() : null;
      const accepted =
        typeof result === "object" && result !== null && (result as Record<string, unknown>)["ok"] === true;
      if (!accepted) throw new Error("The audit email was not accepted");
      return contact;
    },
    onSuccess: (contact) => finish(contact),
  });

  const needsLanguage = hydrated && !hasChosenLanguage;
  const needsAnswers = hydrated && hasChosenLanguage && !isAuditComplete(answers);
  useEffect(() => {
    if (needsLanguage) void navigate({ to: "/clinic-audit/language", replace: true });
    else if (needsAnswers) void navigate({ to: "/clinic-audit", replace: true });
  }, [needsLanguage, needsAnswers, navigate]);

  function finish(contact: AuditContact) {
    setAuditContact(contact, leadSignature(contact, answers));
    markAuditCompleted();
    void navigate({ to: "/clinic-audit/results" });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    const checked = validateContact(form);
    if (!checked.ok) {
      setInvalid(checked.invalid);
      return;
    }
    setInvalid([]);
    const { contact } = checked;
    // The same details and answers are not emailed twice; changed answers are
    // sent again as a new email.
    if (savedSignature === leadSignature(contact, answers)) finish(contact);
    else mutation.mutate(contact);
  }

  function update(field: ContactField, value: string) {
    if (field === "phone") value = limitPhoneInput(value, form.countryCode ?? DEFAULT_COUNTRY_CODE);
    if (field === "countryCode") value = `+${value.replace(/\D/g, "").slice(0, 3)}`;
    setDraft({ ...form, [field]: value, ...(field === "countryCode" ? { phone: limitPhoneInput(form.phone, value) } : {}) });
    if (invalid.includes(field)) setInvalid(invalid.filter((item) => item !== field));
  }

  const ready = hydrated && !needsLanguage && !needsAnswers;
  const errors: Readonly<Record<ContactField, string>> = {
    name: d.nameError,
    phone: d.phoneError,
    countryCode: d.countryCodeError,
    clinicName: d.clinicError,
  };
  const fields: readonly {
    field: ContactField;
    label: string;
    type: "text" | "tel";
    autoComplete: string;
    maxLength: number;
  }[] = [
    { field: "name", label: d.nameLabel, type: "text", autoComplete: "name", maxLength: CONTACT_LIMITS.name },
    { field: "countryCode", label: d.countryCodeLabel, type: "tel", autoComplete: "tel-country-code", maxLength: CONTACT_LIMITS.countryCode },
    { field: "phone", label: d.phoneLabel, type: "tel", autoComplete: "tel-national", maxLength: phoneDigitLimit(form.countryCode ?? DEFAULT_COUNTRY_CODE) },
    { field: "clinicName", label: d.clinicLabel, type: "text", autoComplete: "organization", maxLength: CONTACT_LIMITS.clinicName },
  ];

  return (
    <ClinicAuditShell ready={ready}>
      <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-8 sm:px-6 sm:py-12">
        {ready ? (
          <section className="audit-copy-enter rounded-3xl border border-brand-muted/30 bg-card p-5 text-card-foreground shadow-audit sm:p-9">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <UserRound className="size-6" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h1 className="text-balance mt-5 font-display text-2xl font-bold leading-snug tracking-[-0.02em] text-foreground sm:text-3xl">
              {d.title}
            </h1>
            <p className="mt-3 text-[0.9375rem] leading-7 text-muted-foreground sm:text-base">
              {d.text}
            </p>

            <form noValidate onSubmit={handleSubmit} className="mt-6 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-4">
              {fields.map(({ field, label, type, autoComplete, maxLength }) => {
                const hasError = invalid.includes(field);
                const id = `details-${field}`;
                return (
                  <div key={field} className={field === "countryCode" || field === "phone" ? "min-w-0" : "col-span-2"}>
                    <label htmlFor={id} className="block text-sm font-semibold text-foreground">
                      {label}
                    </label>
                    <input
                      id={id}
                      name={field}
                      type={type}
                      inputMode={type === "tel" ? "numeric" : "text"}
                      autoComplete={autoComplete}
                      maxLength={maxLength}
                      value={form[field] ?? DEFAULT_COUNTRY_CODE}
                      onChange={(event) => update(field, event.target.value)}
                      onPaste={field === "phone" ? (event) => {
                        event.preventDefault();
                        const input = event.currentTarget;
                        const pasted = event.clipboardData.getData("text");
                        const start = input.selectionStart ?? 0;
                        const end = input.selectionEnd ?? input.value.length;
                        update("phone", input.value.slice(0, start) + pasted + input.value.slice(end));
                      } : undefined}
                      aria-invalid={hasError}
                      aria-describedby={[hasError ? `${id}-error` : "", field === "phone" ? `${id}-hint` : ""].filter(Boolean).join(" ") || undefined}
                      className={`mt-2 block min-h-13 w-full rounded-2xl border-2 bg-surface-subtle px-4 text-base text-foreground transition-colors duration-200 focus-visible:border-cta focus-visible:bg-card focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${
                        hasError ? "border-score-review" : "border-border"
                      }`}
                    />
                    {field === "phone" ? <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-muted-foreground">{d.phoneHint}</p> : null}
                    {hasError ? (
                      <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-score-review">
                        {errors[field]}
                      </p>
                    ) : null}
                  </div>
                );
              })}

              {mutation.isError ? (
                <p
                  role="alert"
                  className="col-span-2 rounded-2xl bg-accent px-4 py-3 text-sm leading-6 text-accent-foreground"
                >
                  {d.saveError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={mutation.isPending}
                className="col-span-2 mt-2 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-brand-muted/60 bg-cta px-6 py-3 text-center text-base font-semibold text-cta-foreground shadow-cta transition-all duration-200 hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
              >
                {mutation.isPending ? d.saving : t.ui.completeAudit}
                {mutation.isPending ? null : <ArrowRight className="size-4 shrink-0" aria-hidden="true" />}
              </button>
            </form>

            <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">{d.note}</p>
            <div className="mt-4 text-center">
              <Link
                to="/clinic-audit"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-accent-foreground transition-colors duration-200 hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                {d.back}
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </ClinicAuditShell>
  );
}
