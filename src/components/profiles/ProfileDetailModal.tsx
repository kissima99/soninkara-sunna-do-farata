import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  GraduationCap,
  HeartHandshake,
  Loader2,
  MapPin,
  MessageCircle,
  Moon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProfileAvatar } from "@/components/profiles/ProfileAvatar";
import type { PublicProfile } from "@/lib/types";

type ProfileDetailModalProps = {
  profileId: string | null;
  onClose: () => void;
  onMessage: (profile: PublicProfile) => void;
};

export function ProfileDetailModal({
  profileId,
  onClose,
  onMessage,
}: ProfileDetailModalProps) {
  const detail = useQuery({
    queryKey: ["profile", profileId],
    queryFn: () => api.getProfile(profileId as string),
    enabled: Boolean(profileId),
  });

  const whatsapp = useQuery({
    queryKey: ["whatsapp", profileId],
    queryFn: () => api.getWhatsapp(profileId as string),
    enabled: Boolean(profileId),
  });

  const profile = detail.data?.profile;
  const protectedPhoto = profile
    ? (profile.photo_blurred || profile.photo_visible_on_request) &&
      !profile.photo_revealed
    : false;

  const mutual = whatsapp.data?.mutual ?? false;
  const partnerWhatsapp = whatsapp.data?.partnerWhatsapp ?? null;

  return (
    <Dialog open={Boolean(profileId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] w-[95vw] max-w-2xl overflow-y-auto scrollbar-soft rounded-3xl border-brand-900/10 bg-white p-0 shadow-card">
        {detail.isLoading || !profile ? (
          <div className="flex h-72 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
          </div>
        ) : (
          <>
            <div className="relative h-60 overflow-hidden sm:h-64">
              <ProfileAvatar
                firstName={profile.first_name}
                lastName={profile.last_name}
                photoUrl={profile.profile_photo_url}
                blurred={protectedPhoto}
                className="h-full w-full"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/70 via-brand-950/10 to-transparent" />

              {profile.is_verified && (
                <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-950 shadow-gold">
                  <ShieldCheck className="h-3.5 w-3.5" /> Profil vérifié
                </span>
              )}

              <div className="absolute bottom-4 left-4 right-4">
                <DialogHeader className="space-y-1 text-left">
                  <DialogTitle className="font-display text-2xl font-bold text-cream-50 sm:text-3xl">
                    {profile.first_name} {profile.last_name.charAt(0)}.
                  </DialogTitle>
                  <DialogDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-cream-100/90">
                    <span>{profile.age} ans</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-gold-400" />
                      {profile.city}, {profile.country}
                    </span>
                  </DialogDescription>
                </DialogHeader>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap gap-2">
                {profile.origin_village && (
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
                    Origine soninké · {profile.origin_village}
                  </span>
                )}
                <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-brand-800">
                  {profile.gender}
                </span>
                {protectedPhoto && (
                  <span className="rounded-full bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-800">
                    Photo protégée par pudeur
                  </span>
                )}
                {profile.photo_revealed && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Photo révélée après accord mutuel
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-brand-900/10 bg-cream-50/70 p-4">
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    <Briefcase className="h-3.5 w-3.5 text-gold-600" /> Profession
                  </p>
                  <p className="mt-1 text-sm font-semibold text-brand-900">
                    {profile.profession}
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-900/10 bg-cream-50/70 p-4">
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    <GraduationCap className="h-3.5 w-3.5 text-gold-600" /> Niveau d&apos;étude
                  </p>
                  <p className="mt-1 text-sm font-semibold text-brand-900">
                    {profile.education}
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-900/10 bg-cream-50/70 p-4">
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    <HeartHandshake className="h-3.5 w-3.5 text-gold-600" /> Situation
                  </p>
                  <p className="mt-1 text-sm font-semibold text-brand-900">
                    {profile.marital_status}
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-900/10 bg-cream-50/70 p-4">
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    <Moon className="h-3.5 w-3.5 text-gold-600" /> Pratique religieuse
                  </p>
                  <p className="mt-1 text-sm font-semibold text-brand-900">
                    {profile.religious_practice}
                  </p>
                </div>
              </div>

              {profile.bio && (
                <div className="rounded-2xl border border-brand-900/10 bg-white p-5">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    Présentation
                  </p>
                  <p className="text-sm leading-relaxed text-ink">{profile.bio}</p>
                </div>
              )}

              {protectedPhoto && (
                <p className="rounded-xl bg-gold-50 px-4 py-3 text-xs leading-relaxed text-brand-900">
                  <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-gold-600" />
                  Cette photo est floutée par pudeur. Elle se révèle
                  automatiquement lorsque vous et ce membre avez partagé votre
                  WhatsApp de part et d&apos;autre, dans la messagerie.
                </p>
              )}

              <div className="space-y-3">
                <Button
                  onClick={() => onMessage(profile)}
                  className="w-full rounded-xl bg-brand-900 py-6 text-sm font-bold text-cream-50 shadow-soft hover:bg-brand-800"
                >
                  <MessageCircle className="mr-2 h-4 w-4 text-gold-400" />
                  Envoyer un message sécurisé
                </Button>

                {mutual && partnerWhatsapp ? (
                  <a
                    href={`https://wa.me/${partnerWhatsapp.replace(/[^\d]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-sm font-bold text-white shadow-lg shadow-green-200 transition-colors hover:bg-[#1ebe5a]"
                  >
                    Continuer la discussion sur WhatsApp
                  </a>
                ) : (
                  <p className="rounded-xl bg-cream-50 px-4 py-3 text-center text-xs leading-relaxed text-ink-light">
                    Le numéro WhatsApp n&apos;est jamais affiché publiquement.
                    Proposez un partage mutuel dans la messagerie pour
                    l&apos;obtenir.
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
