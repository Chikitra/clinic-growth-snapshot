# Current tasks

- [x] Extend vibrant mint-and-teal styling across the welcome, language, questions, details and results pages without changing the audit flow.
- [x] Verify the refreshed journey in all four languages on mobile and desktop.

- [x] Add top results consultation buttons before report content, preserving the bottom WhatsApp CTA.
- [x] Connect the official Calendly consultation URL supplied by the owner.
- [x] Verify top consultation CTAs in all four languages on mobile and desktop.

- [x] Add a country-code field defaulting to +91 and restrict mobile-number digits, with matching server checks.
- [x] Verify phone entry, country-code saving and translated details screens on mobile and desktop.

- [x] Replace Google Sheets submission with the Vercel-compatible `/api/send-audit-email` endpoint and Resend.
- [x] Build a professional HTML email containing clinic details, all responses, scores, weaknesses and personalised recommendations.
- [x] Preserve server-side validation and prevent accidental duplicate emails.
- [x] Send a real report email through Resend from `audits@send.chikitra.com` to `chikitramail@gmail.com`; Resend confirmed delivery. The app endpoint has not yet been tested with the new sender.
- [ ] Update the preview's `AUDIT_FROM_EMAIL` to `audits@send.chikitra.com`. Waits on the owner accepting the settings update, which was declined.
- [ ] Verify the audit on the Vercel site. Waits on the owner adding `RESEND_API_KEY`, `AUDIT_RECIPIENT_EMAIL` and `AUDIT_FROM_EMAIL` in Vercel and redeploying.
