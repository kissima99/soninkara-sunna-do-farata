import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Heart,
  Image as ImageIcon,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, useAuthSession } from "@/lib/auth-client";
import { useMe } from "@/hooks/use-me";
import { api } from "@/lib/api";
import type { Gender, ProfilePayload } from "@/lib/types";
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
import { ProfileAvatar } from "@/components/profiles/ProfileAvatar";
import { Logo } from "@/components/brand/Logo";
import { FullScreenLoader } from "@/components/FullScreenLoader";

type StepId =
  | "account"
  | "identity"
  | "location"
  | "contact"
  | "background"
  | "presentation"
  | "photo";

const ALL_STEPS: { id: StepId; title: string; hint: string }[] = [
  { id: "account", title: "Votre compte", hint: "Email et mot de passe" },
  { id: "identity", title: "Votre identité", hint: "Prénom, nom, genre, âge" },
  { id: "location", title: "Résidence & origine", hint: "Pays, ville, village soninké" },
  { id: "contact", title: "Contact privé", hint: "Téléphone / WhatsApp" },
  { id: "background", title: "Parcours & valeurs", hint: "Situation, études, pratique" },
  { id: "presentation", title: "Votre présentation", hint: "Qui êtes-vous ?" },
  { id: "photo", title: "Photo & pudeur", hint: "Photo et confidentialité" },
];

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
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  age: string;
  country: string;
  city: string;
  originVillage: string;
  phone: string;
  maritalStatus: string;
  education: string;
  profession: string;
  religiousPractice: string;
  bio: string;
  photoUrl: string;
  photoBlurred: boolean;
  photoVisibleOnRequest: boolean;
};

const initialForm: FormState = {
  email: "",
  password: "",
  confirmPassword: "",
  firstName: "",
  lastName: "",
  gender: "Femme",
  age: "",
  country: "",
  city: "",
  originVillage: "",
  phone: "",
  maritalStatus: "Célibataire",
  education: "",
  profession: "",
  religiousPractice: "Pratiquant régulier",
  bio: "",
  photoUrl: "",
  photoBlurred: false,
  photoVisibleOnRequest: false,
};

function validateStep(step: StepId, form: FormState): string | null {
  switch (step) {
    case "account": {
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
        return "Veuillez saisir une adresse email valide.";
      }
      if (form.password.length < 8) {
        return "Le mot de passe doit contenir au moins 8 caractères.";
      }
      if (form.password !== form.confirmPassword) {
        return "Les deux mots de passe ne correspondent pas.";
      }
      return null;
    }
    case "identity": {
      if (!form.firstName.trim() || !form.lastName.trim()) {
        return "Veuillez renseigner votre prénom et votre nom.";
      }
      const age = Number(form.age);
      if (!Number.isInteger(age) || age < 18 || age > 99) {
        return "L'âge doit être compris entre 18 et 99 ans.";
      }
      return null;
    }
    case "location": {
      if (!form.country.trim() || !form.city.trim()) {
        return "Veuillez renseigner votre pays et votre ville de résidence.";
      }
      return null;
    }
    case "contact": {
      if (form.phone.replace(/[^\d]/g, "").length < 8) {
        return "Veuillez saisir un numéro de téléphone valide.";
      }
      return null;
    }
    case "background": {
      if (!form.maritalStatus || !form.education || !form.profession.trim()) {
        return "Veuillez compléter votre situation, votre niveau d'étude et votre profession.";
      }
      return null;
    }
    case "presentation": {
      if (form.bio.trim().length < 20) {
        return "Votre présentation doit contenir au moins 20 caractères.";
      }
      return null;
    }
    case "photo":
      return null;
  }
}

export default function Onboarding() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const session = useAuthSession();
  const me = useMe();

  const [form, setForm] = useState<FormState>(initialForm);
  const [currentStepId, setCurrentStepId] = useState<StepId>("account");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasSession = Boolean(session.data?.user);
  const alreadyDone = Boolean(me.data?.profile?.onboarding_completed);

  const visibleSteps = useMemo(
    () => ALL_STEPS.filter((step) => hasSession ? step.id !== "account" : true),
    [hasSession],
  );

  useEffect(() => {
    if (hasSession && currentStepId === "account") {
      setCurrentStepId("identity");
    }
  }, [hasSession, currentStepId]);

  if (session.isPending) {
    return <FullScreenLoader />;
  }

  if (hasSession && me.isLoading) {
    return <FullScreenLoader label="Préparation de votre espace..." />;
  }

  if (alreadyDone) {
    return <Navigate to="/" replace />;
  }

  const currentIndex = Math.max(
    0,
    visibleSteps.findIndex((step) => step.id === currentStepId),
  );
  const currentStep = visibleSteps[currentIndex] ?? visibleSteps[0];
  const isLast = currentIndex === visibleSteps.length - 1;
  const progress = ((currentIndex + 1) / visibleSteps.length) * 100;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const goTo = (index: number) => {
    const target = visibleSteps[index];
    if (target) {
      setCurrentStepId(target.id);
      setError(null);
    }
  };

  const createAccount = async () => {
    const signUp = (authClient as unknown as {
      signUp: {
        email: (input: { email: string; password: string; name: string }) => Promise<{
          error?: { message?: string } | null;
        }>;
      };
    }).signUp;

    const result = await signUp.email({
      email: form.email.trim(),
      password: form.password,
      name: form.email.trim().split("@")[0],
    });

    if (result?.error) {
      const message = result.error.message ?? "";
      if (/exist/i.test(message)) {
        throw new Error(
          "Un compte existe déjà avec cet email. Connectez-vous pour continuer.",
        );
      }
      throw new Error(message || "Impossible de créer votre compte pour le moment.");
    }

    await queryClient.invalidateQueries({ queryKey: ["me"] });
    setCurrentStepId("identity");
  };

  const submitProfile = async () => {
    const payload: ProfilePayload = {
      first_name: form.firstName.trim(),
      last_name: form.lastName.trim(),
      gender: form.gender,
      age: Number(form.age),
      country: form.country.trim(),
      city: form.city.trim(),
      origin_village: form.originVillage.trim() || null,
      phone: form.phone.trim() || null,
      whatsapp_number: form.phone.trim() || null,
      marital_status: form.maritalStatus,
      education: form.education,
      profession: form.profession.trim(),
      religious_practice: form.religiousPractice,
      bio: form.bio.trim() || null,
      profile_photo_url: form.photoUrl || null,
      photo_blurred: form.photoBlurred,
      photo_visible_on_request: form.photoVisibleOnRequest,
    };

    await api.saveProfile(payload);
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    navigate("/welcome", { replace: true });
  };

  const handleNext = async () => {
    const validationError = validateStep(currentStep.id, form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (currentStep.id === "account") {
        await createAccount();
        toast.success("Compte créé. Complétons votre profil.");
        return;
      }

      if (isLast) {
        await submitProfile();
        return;
      }

      goTo(currentIndex + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) goTo(currentIndex - 1);
  };

  return (
    <div className="min-h-screen bg-cream-50 lg:flex">
      <aside className="relative hidden w-[38%] overflow-hidden bg-brand-900 p-10 text-cream-50 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 pattern-soninke-dark" />
        <div className="pointer-events-none absolute -right-20 top-1/3 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative">
          <Logo variant="light" />
        </div>
        <div className="relative">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-gold-300">
            Ha Bismillah · Mariage sérieux
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight">
            Votre profil, votre pudeur, votre histoire.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-100/85">
            Sept petites étapes pour rejoindre la famille SONINKARA SUNNA DO
            FARATA et rencontrer des membres sérieux de la diaspora soninké.
          </p>
        </div>
        <div className="relative space-y-3 text-sm text-brand-100/90">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-gold-400" /> Profils vérifiés
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-gold-400" /> Photo floutée si vous le
            souhaitez
          </div>
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-gold-400" /> Contact WhatsApp privé
            par défaut
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col items-center px-4 py-8 sm:px-8 lg:py-12">
        <div className="w-full max-w-2xl">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo />
          </div>

          <div className="overflow-hidden rounded-[1.75rem] border border-brand-900/10 bg-white shadow-card">
            <div className="relative overflow-hidden bg-brand-900 px-6 py-6 text-cream-50 sm:px-8">
              <div className="pointer-events-none absolute inset-0 pattern-soninke-dark opacity-70" />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-gold-300">
                    Créer mon profil
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold">
                    {currentStep.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-brand-100/80">
                    {currentStep.hint}
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-500 font-display text-lg font-bold text-brand-950">
                  {currentIndex + 1}
                </span>
              </div>
              <div className="relative mt-5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-600 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] font-medium uppercase tracking-wider text-brand-100/70">
                  Étape {currentIndex + 1} sur {visibleSteps.length}
                </p>
              </div>
            </div>

            <div className="px-6 py-7 sm:px-8">
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              {currentStep.id === "account" && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-brand-900">
                    <p className="flex items-start gap-2">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                      Uniquement email et mot de passe — aucune connexion Gmail
                      ou réseau social n&apos;est requise.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-brand-900">Adresse email</Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="vous@exemple.com"
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60 pl-10"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-brand-900">Mot de passe</Label>
                      <Input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        value={form.password}
                        onChange={(e) => update("password", e.target.value)}
                        placeholder="8 caractères minimum"
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm" className="text-brand-900">Confirmer le mot de passe</Label>
                      <Input
                        id="confirm"
                        type="password"
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={(e) => update("confirmPassword", e.target.value)}
                        placeholder="Répétez le mot de passe"
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                      />
                    </div>
                  </div>
                  <p className="text-sm text-ink-light">
                    Déjà membre ?{" "}
                    <Link to="/auth/sign-in" className="font-semibold text-gold-700 hover:underline">
                      Connectez-vous ici
                    </Link>
                  </p>
                </div>
              )}

              {currentStep.id === "identity" && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="text-brand-900">Prénom</Label>
                      <Input
                        id="firstName"
                        value={form.firstName}
                        onChange={(e) => update("firstName", e.target.value)}
                        placeholder="Ex : Aminata"
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="text-brand-900">Nom</Label>
                      <Input
                        id="lastName"
                        value={form.lastName}
                        onChange={(e) => update("lastName", e.target.value)}
                        placeholder="Ex : Diallo"
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-brand-900">Genre</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {(["Femme", "Homme"] as Gender[]).map((option) => {
                        const active = form.gender === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => update("gender", option)}
                            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                              active
                                ? "border-gold-500 bg-brand-900 text-cream-50 shadow-soft"
                                : "border-brand-900/15 bg-cream-50/60 text-brand-900 hover:border-gold-400"
                            }`}
                          >
                            <User className="h-4 w-4" />
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age" className="text-brand-900">Âge</Label>
                    <Input
                      id="age"
                      type="number"
                      min={18}
                      max={99}
                      value={form.age}
                      onChange={(e) => update("age", e.target.value)}
                      placeholder="Ex : 28"
                      className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                    />
                  </div>
                </div>
              )}

              {currentStep.id === "location" && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="country" className="text-brand-900">Pays de résidence</Label>
                      <Input
                        id="country"
                        value={form.country}
                        onChange={(e) => update("country", e.target.value)}
                        placeholder="Ex : Sénégal, Mali, France..."
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city" className="text-brand-900">Ville</Label>
                      <Input
                        id="city"
                        value={form.city}
                        onChange={(e) => update("city", e.target.value)}
                        placeholder="Ex : Dakar, Paris, Bamako..."
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="origin" className="text-brand-900">
                      Village / Région d&apos;origine soninké{" "}
                      <span className="font-normal text-ink-light">(optionnel)</span>
                    </Label>
                    <Input
                      id="origin"
                      value={form.originVillage}
                      onChange={(e) => update("originVillage", e.target.value)}
                      placeholder="Ex : Kayes, Bakel, Ballou, Sélibaby..."
                      className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                    />
                    <p className="text-xs text-ink-light">
                      Votre village d&apos;origine aide les membres de la
                      diaspora à vous identifier plus facilement.
                    </p>
                  </div>
                </div>
              )}

              {currentStep.id === "contact" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-brand-900">
                      Numéro de téléphone / WhatsApp
                    </Label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
                      <Input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="+221 77 123 45 67"
                        className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60 pl-10"
                      />
                    </div>
                  </div>
                  <div className="rounded-2xl border border-brand-900/10 bg-cream-50 px-4 py-3 text-sm text-ink-light">
                    <p className="flex items-start gap-2">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                      Votre numéro reste strictement privé. Il n&apos;est jamais
                      affiché publiquement et n&apos;est partagé que lors d&apos;un
                      accord mutuel dans la messagerie.
                    </p>
                  </div>
                </div>
              )}

              {currentStep.id === "background" && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-brand-900">Situation matrimoniale</Label>
                      <Select
                        value={form.maritalStatus}
                        onValueChange={(v) => update("maritalStatus", v)}
                      >
                        <SelectTrigger className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60">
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
                      <Label className="text-brand-900">Niveau d&apos;étude</Label>
                      <Select
                        value={form.education}
                        onValueChange={(v) => update("education", v)}
                      >
                        <SelectTrigger
                          data-testid="education-select"
                          className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                        >
                          <SelectValue placeholder="Choisir..." />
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
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profession" className="text-brand-900">Profession</Label>
                    <Input
                      id="profession"
                      value={form.profession}
                      onChange={(e) => update("profession", e.target.value)}
                      placeholder="Ex : Enseignante, Ingénieur, Commerçant..."
                      className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-brand-900">Pratique religieuse</Label>
                    <Select
                      value={form.religiousPractice}
                      onValueChange={(v) => update("religiousPractice", v)}
                    >
                      <SelectTrigger className="h-12 rounded-xl border-brand-900/15 bg-cream-50/60">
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
              )}

              {currentStep.id === "presentation" && (
                <div className="space-y-3">
                  <Label htmlFor="bio" className="text-brand-900">
                    Qui suis-je et ce que je recherche ?
                  </Label>
                  <Textarea
                    id="bio"
                    value={form.bio}
                    onChange={(e) => update("bio", e.target.value)}
                    placeholder="Parlez de vous, de vos valeurs, de votre famille et de ce que vous recherchez chez votre futur(e) conjoint(e)..."
                    className="min-h-[180px] rounded-xl border-brand-900/15 bg-cream-50/60"
                  />
                  <div className="flex items-center justify-between text-xs text-ink-light">
                    <span>Soyez sincère et respectueux — cela inspire confiance.</span>
                    <span>{form.bio.trim().length} / 2000</span>
                  </div>
                </div>
              )}

              {currentStep.id === "photo" && (
                <div className="space-y-6">
                  <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                    <ProfileAvatar
                      firstName={form.firstName || "S"}
                      lastName={form.lastName}
                      photoUrl={form.photoUrl || null}
                      blurred={form.photoBlurred}
                      className="h-28 w-28 shrink-0 rounded-full border-4 border-gold-200 shadow-soft"
                    />
                    <div className="flex-1 space-y-3">
                      <div>
                        <Label className="text-brand-900">
                          Choisissez une photo de profil
                        </Label>
                        <p className="mt-1 text-xs text-ink-light">
                          La photo est optionnelle. Vous pourrez la modifier à
                          tout moment depuis Mon Profil.
                        </p>
                      </div>
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                        {PHOTO_PRESETS.map((url) => {
                          const active = form.photoUrl === url;
                          return (
                            <button
                              key={url}
                              type="button"
                              onClick={() => update("photoUrl", url)}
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
                        value={form.photoUrl}
                        onChange={(e) => update("photoUrl", e.target.value)}
                        placeholder="Ou collez le lien d'une photo (https://...)"
                        className="h-11 rounded-xl border-brand-900/15 bg-cream-50/60"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-brand-900/10 bg-cream-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Label className="flex items-center gap-2 text-brand-900">
                          <Eye className="h-4 w-4 text-gold-600" /> Flouter ma photo
                        </Label>
                        <p className="mt-1 text-xs text-ink-light">
                          Votre photo apparaîtra floutée dans le fil des
                          profils, par pudeur.
                        </p>
                      </div>
                      <Switch
                        checked={form.photoBlurred}
                        onCheckedChange={(v) => update("photoBlurred", v)}
                      />
                    </div>
                    <div className="h-px bg-brand-900/10" />
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Label className="flex items-center gap-2 text-brand-900">
                          <ShieldCheck className="h-4 w-4 text-gold-600" /> Visible sur demande
                        </Label>
                        <p className="mt-1 text-xs text-ink-light">
                          Votre photo n&apos;est révélée qu&apos;après un accord
                          mutuel (partage WhatsApp réciproque).
                        </p>
                      </div>
                      <Switch
                        checked={form.photoVisibleOnRequest}
                        onCheckedChange={(v) => update("photoVisibleOnRequest", v)}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-gold-50 px-4 py-3 text-xs text-brand-900">
                    <ImageIcon className="h-4 w-4 shrink-0 text-gold-600" />
                    Vos préférences de photo peuvent être modifiées à tout
                    moment dans « Mon Profil ».
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-brand-900/10 bg-cream-50/60 px-6 py-4 sm:px-8">
              {currentIndex > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={submitting}
                  className="rounded-xl border-brand-900/20 text-brand-900 hover:bg-white"
                >
                  <ArrowLeft className="mr-1.5 h-4 w-4" /> Précédent
                </Button>
              ) : (
                <span className="text-xs text-ink-light">
                  {hasSession ? "Ravi de vous revoir !" : "Ha Bismillah, bienvenue !"}
                </span>
              )}

              <Button
                type="button"
                onClick={handleNext}
                disabled={submitting}
                className="rounded-xl bg-brand-900 px-5 text-cream-50 shadow-soft hover:bg-brand-800"
              >
                {submitting ? (
                  "Enregistrement..."
                ) : currentStep.id === "account" ? (
                  <>
                    Créer mon compte <ArrowRight className="ml-1.5 h-4 w-4" />
                  </>
                ) : isLast ? (
                  <>
                    Terminer <Sparkles className="ml-1.5 h-4 w-4 text-gold-400" />
                  </>
                ) : (
                  <>
                    Suivant <ArrowRight className="ml-1.5 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-ink-light">
            En créant votre profil, vous vous engagez à respecter la{" "}
            <Link to="/about" className="font-semibold text-gold-700 hover:underline">
              charte de respect
            </Link>{" "}
            de SONINKARA SUNNA DO FARATA.
          </p>
        </div>
      </main>
    </div>
  );
}
