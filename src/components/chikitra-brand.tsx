import { Link } from "@tanstack/react-router";

const CHIKITRA_ICON =
  "https://www.chikitra.com/assets/chikitra-logo-ez2RJOow.avif";
const CHIKITRA_WORDMARK =
  "https://www.chikitra.com/assets/Long_logo_original_final-BxBxpRrT.png";

export function ChikitraWordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Chikitra audit home"
      className={`inline-flex items-center gap-2 ${className}`}
    >
      <img
        src={CHIKITRA_ICON}
        alt=""
        width="32"
        height="32"
        className="h-8 w-auto object-contain"
      />
      <img
        src={CHIKITRA_WORDMARK}
        alt="Chikitra"
        width="148"
        height="30"
        className="h-6 w-auto object-contain"
      />
    </Link>
  );
}
