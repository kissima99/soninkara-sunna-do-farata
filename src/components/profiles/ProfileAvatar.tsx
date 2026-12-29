import { useState } from "react";

type ProfileAvatarProps = {
  firstName: string;
  lastName?: string;
  photoUrl?: string | null;
  blurred?: boolean;
  className?: string;
  imgClassName?: string;
  showBlurBadge?: boolean;
};

export function ProfileAvatar({
  firstName,
  lastName = "",
  photoUrl,
  blurred = false,
  className = "h-full w-full",
  imgClassName = "",
  showBlurBadge = false,
}: ProfileAvatarProps) {
  const [failed, setFailed] = useState(false);
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?";

  if (!photoUrl || failed) {
    return (
      <div
        className={`relative flex items-center justify-center bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 ${className}`}
      >
        <span className="font-display text-2xl font-semibold text-gold-300">
          {initials}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={photoUrl}
        alt={`Photo de ${firstName}`}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-700 ${imgClassName}`}
        style={blurred ? { filter: "blur(14px)", transform: "scale(1.08)" } : undefined}
      />
      {blurred && showBlurBadge && (
        <span className="absolute bottom-2 left-2 rounded-full bg-brand-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50 backdrop-blur">
          Photo floutée
        </span>
      )}
    </div>
  );
}
