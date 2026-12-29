import { ArrowUpRight, Briefcase, MapPin, ShieldCheck } from "lucide-react";
import { ProfileAvatar } from "@/components/profiles/ProfileAvatar";
import type { PublicProfile } from "@/lib/types";

type ProfileCardProps = {
  profile: PublicProfile;
  onSelect: (profile: PublicProfile) => void;
};

export function ProfileCard({ profile, onSelect }: ProfileCardProps) {
  const isPhotoProtected =
    profile.photo_blurred || profile.photo_visible_on_request;

  return (
    <button
      type="button"
      onClick={() => onSelect(profile)}
      data-testid="profile-card"
      className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-brand-900/10 bg-white text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-300 hover:shadow-card"
    >
      <div className="relative h-56 overflow-hidden">
        <ProfileAvatar
          firstName={profile.first_name}
          lastName={profile.last_name}
          photoUrl={profile.profile_photo_url}
          blurred={isPhotoProtected}
          className="h-full w-full"
          imgClassName="group-hover:scale-105"
          showBlurBadge={isPhotoProtected}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/55 via-transparent to-transparent" />

        {profile.is_verified && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-gold-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-950 shadow-gold">
            <ShieldCheck className="h-3 w-3" /> Vérifié
          </span>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <span className="rounded-full bg-brand-950/55 px-2.5 py-1 text-[11px] font-semibold text-cream-50 backdrop-blur">
            {profile.gender === "Femme" ? "Femme" : "Homme"} · {profile.age} ans
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-bold leading-tight text-brand-900">
            {profile.first_name} {profile.last_name.charAt(0)}.
          </h3>
          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-brand-900 transition-colors group-hover:bg-gold-500 group-hover:text-brand-950">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-light">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gold-600" />
            {profile.city}, {profile.country}
          </span>
        </div>

        {profile.origin_village && (
          <span className="mt-2 inline-flex w-fit items-center rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-800">
            Origine {profile.origin_village}
          </span>
        )}

        <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-800">
          <Briefcase className="h-4 w-4 text-gold-600" />
          <span className="line-clamp-1">{profile.profession}</span>
        </div>
      </div>
    </button>
  );
}
