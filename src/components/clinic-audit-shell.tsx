import type { ReactNode } from "react";
import { ChikitraWordmark } from "@/components/chikitra-brand";

/** Shared backdrop and header for every clinic audit screen. */
export function ClinicAuditShell({
  children,
  ready,
  wide,
}: {
  children: ReactNode;
  ready?: boolean;
  wide?: boolean;
}) {
  return (
    <main
      data-ready={ready ? "true" : "false"}
      className="relative flex min-h-dvh flex-col bg-primary text-primary-foreground"
    >
      <div aria-hidden="true" className="audit-dots pointer-events-none absolute inset-0 opacity-20" />
      <div aria-hidden="true" className="audit-glow pointer-events-none absolute inset-0" />
      <header
        className={`relative mx-auto grid w-full ${wide ? "max-w-4xl" : "max-w-2xl"} grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 pt-5 sm:px-6 sm:pt-7`}
      >
        <ChikitraWordmark />
        <span className="shrink-0 rounded-full border border-brand-muted/40 px-3 py-1 text-[0.6875rem] font-semibold tracking-[0.14em] text-brand-bright">
          FREE CLINIC AUDIT
        </span>
      </header>
      {children}
    </main>
  );
}
