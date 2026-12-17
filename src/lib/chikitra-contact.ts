/**
 * Chikitra's WhatsApp consultation number: country code then number, digits
 * only (India, +91 92422 62240). Change it here and nowhere else.
 */
export const CHIKITRA_WHATSAPP_NUMBER = "919242262240";

/** Chikitra's official clinic-audit consultation booking page. */
export const CHIKITRA_CALENDLY_URL = "https://calendly.com/chikitraofficial/chikitra-clinic-audit-consultation";

/** Click-to-chat link with a pre-filled message; null when no number is set. */
export function buildWhatsAppLink(
  message: string,
  number: string = CHIKITRA_WHATSAPP_NUMBER,
): string | null {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
