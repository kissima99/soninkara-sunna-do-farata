import { Link } from "react-router-dom";

type LogoProps = {
  variant?: "dark" | "light";
  compact?: boolean;
  className?: string;
};

export function Logo({ variant = "dark", compact = false, className = "" }: LogoProps) {
  const textColor = variant === "light" ? "text-cream-50" : "text-brand-900";
  const subColor = variant === "light" ? "text-gold-300" : "text-gold-600";

  return (
    <Link to="/" className={`group flex items-center gap-3 ${className}`}>
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
        <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
          <rect x="3" y="3" width="42" height="42" rx="14" fill="#162447" />
          <path
            d="M24 8L40 24L24 40L8 24Z"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="1.6"
            strokeOpacity="0.9"
          />
          <circle cx="24" cy="24" r="8.5" fill="none" stroke="#D4AF37" strokeWidth="2" />
          <circle cx="20" cy="24" r="6" fill="none" stroke="#FAF9F6" strokeWidth="1.4" strokeOpacity="0.9" />
          <circle cx="28" cy="24" r="6" fill="none" stroke="#FAF9F6" strokeWidth="1.4" strokeOpacity="0.9" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className={`font-display text-lg font-bold tracking-tight ${textColor}`}>
            SONINKARA
          </span>
          <span className={`text-[10px] font-bold uppercase tracking-[0.22em] ${subColor}`}>
            Sunna · Do · Farata
          </span>
        </span>
      )}
    </Link>
  );
}
