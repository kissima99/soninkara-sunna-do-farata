import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Check,
  Eye,
  Lock,
  Mail,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { RequireAuth } from "@/components/RequireAuth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProfileAvatar } from "@/components/profiles/ProfileAvatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { useMe } from "@/hooks/use-me";
import type { Gender, ProfilePayload } from "@/lib/types";

const MARITAL_STATUS = ["Célibataire", "Divorcé(e)", "Veuf(ve)"];
const EDUCATION_OPTIONS = [
  "Aucun diplôme",
  "CEPE",
  "BEPC",
  "Baccalauréat",
  "Licence",
  "Master",
  "Doctorat",
  "Formation professionnelle",
];
const RELIGIOUS_OPTIONS = [
  "Très pratiquant",
  "Pratiquant régulier",
  "Pratiquant modéré",
  "En apprentissage",
];
const PHOTO_PRESETS = [
  "https://randomuser.me/api/portraits/women/68.jpg",
  "https://randomuser.me/api/portraits/women/44.jpg",
  "https://randomuser.me/api/portraits/women/65.jpg",
  "https://randomuser.me/api/portraits/women/90.jpg",
  "https://randomuser.me/api/portraits/men/32.jpg",
  "https://randomuser.me/api/portraits/men/45.jpg",
  "https://randomuser.me/api/portraits/men/52.jpg",
  "https://randomuser.me/api/portraits/men/11.jpg",
];

type FormState = {
  first_name: string;
  last_name: string;
  gender: Gender;
  age: string;
  country: string;
  city: string;
  origin_village: string;
  phone: string;
  marital_status: string;
  education: string;
  profession: string;
  religious_practice: string;
  bio: string;
  profile_photo_url: string;
  photo_blurred: boolean;
  photo_visible_on_request: boolean;
};

function ProfileContent() {
  const me = useMe();
  const queryClient = useQueryClient();
  const profile = me.data?.profile;
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile && !form) {
      setForm({
        first_name: profile.first_name,
        last_name: profile.last_name,
        gender: profile.gender,
        age: String(profile.age),
        country: profile.country,
        city: profile.city,
        origin_village: profile.origin_village ?? "",
        phone: profile.whatsapp_number ?? "",
        marital_status: profile.marital_status,
        education: profile.education,
        profession: profile.profession,
        religious_practice: profile.religious_practice,
        bio: profile.bio ?? "",
        profile_photo_url: profile.profile_photo_url ?? "",
        photo_blurred: profile.photo_blurred,
        photo_visible_on_request: profile.photo_visible_on_request,
      });
    }
  }, [profile, form]);

  if (!profile || !form) {
    return null;
  }

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: ProfilePayload = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        gender: form.gender,
        age: Number(form.age),
        country: form.country.trim(),
        city: form.city.trim(),
        origin_village: form.origin_village.trim() || null,
        phone: form.phone.trim() || null,
        whatsapp_number: form.phone.trim() || null,
        marital_status: form.marital_status,
        education: form.education,
        profession: form.profession.trim(),
        religious_practice: form.religious_practice,
        bio: form.bio.trim() || null,
        profile_photo_url: form.profile_photo_url.trim() || null,
        photo_blurred: form.photo_blurred,
        photo_visible_on_request: form.photo_visible_on_request,
      };
      const result = await api.saveProfile(payload);
      queryClient.setQueryData(["me"], (old: typeof me.data) =>
        old ? { ...old, profile: result.profile } : old,
      );
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Votre profil a été mis à jour.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Enregistrement impossible.",
      );
    } finally {
      setSaving(false);
    }
  };

  const photoProtected = form.photo_blurred || form.photo_visible_on_request;

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-700">
            Espace personnel
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-900">
            Mon Profil
          </h1>
          <p className="mt-1 text-sm text-ink-light">
            Gérez vos informations, la visibilité de votre photo et vos
            préférences de contact.
          </p>
        </div>

        <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-4">
            <div className="rounded-3xl border border-brand-900/10 bg-white p-6 text-center shadow-soft">
              <div className="relative mx-auto w-fit">
                <ProfileAvatar
                  firstName={form.first_name || "S"}
                  lastName={form.last_name}
                  photoUrl={form.profile_photo_url || null}
                  blurred={photoProtected}
                  className="h-28 w-28 rounded-full border-4 border-gold-200 shadow-soft"
                />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-brand-900">
                {form.first_name} {form.last_name}
              </h2>
              <p className="text-sm text-ink-light">
                {form.age} ans · {form.city}, {form.country}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    profile.is_verified
                      ? "bg-gold-100 text-gold-800"
                      : "bg-cream-100 text-ink-light"
                  }`}
                >
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {profile.is_verified ? "Profil vérifié" : "En cours de vérification"}
                </span>
              </div>

              <div className="mt-5 space-y-2 rounded-2xl bg-cream-50 p-4 text-left text-xs text-ink-light">
                <p className="flex items-start gap-2">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Votre numéro WhatsApp n&apos;est jamais affiché publiquement.
                </p>
                {photoProtected && (
                  <p className="flex items-start gap-2">
                    <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                    Votre photo est protégée par pudeur.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-brand-900/10 bg-white p-5 shadow-soft">
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700">
                <Mail className="h-3.5 w-3.5 text-gold-600" /> Compte
              </p>
              <p className="text-sm font-semibold text-brand-900">
                {profile.email}
              </p>
              <p className="mt-1 text-xs text-ink-light">
                Votre adresse email sert uniquement à vous connecter.
              </p>
            </div>
          </aside>

          <div className="space-y-6">
            <section className="rounded-3xl border border-brand-900/10 bg-white p-6 shadow-soft">
              <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-brand-900">
                <User className="h-4 w-4 text-gold-600" /> Informations
                personnelles
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Prénom</Label>
                  <Input
                    id="first_name"
                    value={form.first_name}
                    onChange={(e) => update("first_name", e.target.value)}
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Nom</Label>
                  <Input
                    id="last_name"
                    value={form.last_name}
                    onChange={(e) => update("last_name", e.target.value)}
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Genre</Label>
                  <Input
                    value={form.gender}
                    disabled
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-100/70"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Âge</Label>
                  <Input
                    id="age"
                    type="number"
                    min={18}
                    max={99}
                    value={form.age}
                    onChange={(e) => update("age", e.target.value)}
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-brand-900/10 bg-white p-6 shadow-soft">
              <h3 className="mb-4 font-display text-lg font-bold text-brand-900">
                Résidence & origine
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="country">Pays</Label>
                  <Input
                    id="country"
                    value={form.country}
                    onChange={(e) => update("country", e.target.value)}
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Ville</Label>
                  <Input
                    id="city"
                    value={form.city}
                    onChange={(e) => update("city", e.target.value)}
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="origin_village">
                    Village / région d&apos;origine soninké
                  </Label>
                  <Input
                    id="origin_village"
                    value={form.origin_village}
                    onChange={(e) => update("origin_village", e.target.value)}
                    placeholder="Ex : Kayes, Bakel, Ballou..."
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-brand-900/10 bg-white p-6 shadow-soft">
              <h3 className="mb-4 font-display text-lg font-bold text-brand-900">
                Parcours & valeurs
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Situation matrimoniale</Label>
                  <Select
                    value={form.marital_status}
                    onValueChange={(v) => update("marital_status", v)}
                  >
                    <SelectTrigger className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MARITAL_STATUS.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Niveau d&apos;étude</Label>
                  <Select
                    value={form.education}
                    onValueChange={(v) => update("education", v)}
                  >
                    <SelectTrigger className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EDUCATION_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profession">Profession</Label>
                  <Input
                    id="profession"
                    value={form.profession}
                    onChange={(e) => update("profession", e.target.value)}
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pratique religieuse</Label>
                  <Select
                    value={form.religious_practice}
                    onValueChange={(v) => update("religious_practice", v)}
                  >
                    <SelectTrigger className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RELIGIOUS_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Label htmlFor="bio">Qui suis-je et ce que je recherche ?</Label>
                <Textarea
                  id="bio"
                  value={form.bio}
                  onChange={(e) => update("bio", e.target.value)}
                  className="min-h-[140px] rounded-xl border-brand-900/10 bg-cream-50/60"
                />
              </div>
            </section>

            <section className="rounded-3xl border border-brand-900/10 bg-white p-6 shadow-soft">
              <h3 className="mb-4 font-display text-lg font-bold text-brand-900">
                Photo & pudeur
              </h3>
              <div className="flex flex-col gap-5 sm:flex-row">
                <ProfileAvatar
                  firstName={form.first_name || "S"}
                  lastName={form.last_name}
                  photoUrl={form.profile_photo_url || null}
                  blurred={photoProtected}
                  className="h-24 w-24 shrink-0 rounded-2xl border-2 border-gold-200"
                />
                <div className="flex-1 space-y-3">
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {PHOTO_PRESETS.map((url) => {
                      const active = form.profile_photo_url === url;
                      return (
                        <button
                          key={url}
                          type="button"
                          onClick={() => update("profile_photo_url", url)}
                          aria-label="Choisir cette photo"
                          className={`relative aspect-square overflow-hidden rounded-full border-2 transition-all ${
                            active
                              ? "border-gold-500 ring-2 ring-gold-300"
                              : "border-transparent opacity-80 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={url}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                          {active && (
                            <span className="absolute inset-0 flex items-center justify-center bg-brand-900/45 text-cream-50">
                              <Check className="h-4 w-4" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <Input
                    value={form.profile_photo_url}
                    onChange={(e) => update("profile_photo_url", e.target.value)}
                    placeholder="Ou collez le lien d'une photo (https://...)"
                    className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                  />
                </div>
              </div>

              <div className="mt-5 space-y-3 rounded-2xl border border-brand-900/10 bg-cream-50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-gold-600" /> Flouter ma photo
                    </Label>
                    <p className="mt-1 text-xs text-ink-light">
                      Votre photo apparaît floutée dans le fil des profils.
                    </p>
                  </div>
                  <Switch
                    checked={form.photo_blurred}
                    onCheckedChange={(v) => update("photo_blurred", v)}
                  />
                </div>
                <div className="h-px bg-brand-900/10" />
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-gold-600" /> Visible
                      sur demande
                    </Label>
                    <p className="mt-1 text-xs text-ink-light">
                      Photo révélée uniquement après un accord mutuel de partage
                      WhatsApp.
                    </p>
                  </div>
                  <Switch
                    checked={form.photo_visible_on_request}
                    onCheckedChange={(v) => update("photo_visible_on_request", v)}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-brand-900/10 bg-white p-6 shadow-soft">
              <h3 className="mb-4 font-display text-lg font-bold text-brand-900">
                Contact privé
              </h3>
              <div className="space-y-2">
                <Label htmlFor="phone">Numéro de téléphone / WhatsApp</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+221 77 123 45 67"
                  className="h-11 rounded-xl border-brand-900/10 bg-cream-50/60"
                />
                <p className="text-xs text-ink-light">
                  Ce numéro n&apos;est jamais affiché publiquement. Il n&apos;est
                  partagé dans la messagerie qu&apos;après un accord mutuel entre
                  vous et le membre.
                </p>
              </div>
            </section>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-brand-900 px-6 py-5 text-sm font-bold text-cream-50 shadow-soft hover:bg-brand-800"
              >
                <Save className="mr-2 h-4 w-4 text-gold-400" />
                {saving ? "Enregistrement..." : "Enregistrer les modifications"}
              </Button>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}

export default function Profile() {
  return (
    <RequireAuth>
      <ProfileContent />
    </RequireAuth>
  );
}
