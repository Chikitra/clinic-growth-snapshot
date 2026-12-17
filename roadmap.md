# Current tasks

- [x] Replace Google Sheets submission with the Vercel-compatible `/api/send-audit-email` endpoint and Resend.
- [x] Build a professional HTML email containing clinic details, all responses, scores, weaknesses and personalised recommendations.
- [x] Preserve server-side validation and prevent accidental duplicate emails.
- [ ] Send a real test email end to end. Waits on the owner's recipient Gmail address and verified sender address.
- [ ] Verify the audit on the Vercel site. Waits on the owner adding `RESEND_API_KEY`, `AUDIT_RECIPIENT_EMAIL` and `AUDIT_FROM_EMAIL` in Vercel and redeploying.
