import { Link } from "react-router-dom";
import {
  BookOpen,
  Eye,
  Heart,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useAuthSession } from "@/lib/auth-client";

const VALUES = [
  {
    icon: Users,
    title: "Respect",
    text: "Chaque membre est traité avec dignité, dans le respect des enseignements de l'islam et des valeurs soninké.",
  },
  {
    icon: Eye,
    title: "Pudeur",
    text: "La photo peut rester floutée et le contact WhatsApp n'est jamais exposé publiquement.",
  },
  {
    icon: BookOpen,
    title: "Sunna & Farata",
    text: "La plateforme encourage des rencontres sérieuses, en vue d'un mariage béni et durable.",
  },
  {
    icon: Heart,
    title: "Famille",
    text: "Le mariage unit deux familles : la plateforme valorise l'honnêteté, la sincérité et l'engagement.",
  },
];

const CHARTER = [
  "Tous les membres s'engagent à fournir des informations exactes et sincères.",
  "Le harcèlement, les propos irrespectueux ou la pression sur un membre entraînent une exclusion immédiate.",
  "Le numéro WhatsApp n'est jamais affiché publiquement : il ne se partage qu'avec un accord mutuel.",
  "La messagerie interne est destinée à faire connaissance dans le respect ; toute sollicitation déplacée est signalée.",
  "Les photos floutées ou visibles sur demande doivent être respectées : aucune diffusion n'est tolérée.",
  "La plateforme est réservée aux personnes majeures cherchant une relation sérieuse en vue du mariage.",
];

export default function About() {
  const session = useAuthSession();
  const isLoggedIn = Boolean(session.data?.user);

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-brand-900/10 bg-brand-900 text-cream-50">
          <div className="pointer-events-none absolute inset-0 pattern-soninke-dark" />
          <div className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-gold-500/20 blur-3xl" />
          <div className="relative mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 sm:py-16 lg:px-8">
            <p className="mx-auto mb-3 w-fit rounded-full border border-gold-400/40 bg-gold-500/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.26em] text-gold-300">
              Notre charte · Soninkara Sunna Do Farata
            </p>
            <h1 className="mx-auto max-w-3xl font-display text-3xl font-bold leading-tight sm:text-4xl">
              Le mariage sérieux, dans le respect de notre foi et de nos
              traditions
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-brand-100/85 sm:text-base">
              SONINKARA SUNNA DO FARATA est dédiée à la communauté soninké du
              monde entier : Afrique de l&apos;Ouest, Europe, Amérique du Nord.
              Inspirée de la rigueur de farata.com, elle permet aux hommes et
              aux femmes soninké de se rencontrer en vue d&apos;un mariage béni.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to={isLoggedIn ? "/" : "/onboarding"}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-brand-950 shadow-gold transition-transform hover:-translate-y-0.5"
              >
                <Sparkles className="h-4 w-4" />
                {isLoggedIn ? "Découvrir les profils" : "Créer mon profil"}
              </Link>
              <Link
                to={isLoggedIn ? "/messages" : "/auth/sign-in"}
                className="inline-flex items-center gap-2 rounded-2xl border border-cream-50/25 bg-cream-50/10 px-5 py-3 text-sm font-semibold text-cream-50 backdrop-blur transition-colors hover:bg-cream-50/20"
              >
                <HeartHandshake className="h-4 w-4 text-gold-400" />
                {isLoggedIn ? "Ma messagerie" : "Se connecter"}
              </Link>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
          <section>
            <h2 className="text-center font-display text-2xl font-bold text-brand-900 sm:text-3xl">
              Nos valeurs
            </h2>
            <div className="gold-rule mx-auto my-4 h-px w-32" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((value) => {
                const Icon = value.icon;
                return (
                  <div
                    key={value.title}
                    className="rounded-3xl border border-brand-900/10 bg-white p-6 shadow-soft transition-transform hover:-translate-y-1"
                  >
                    <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-900 text-gold-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-lg font-bold text-brand-900">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-light">
                      {value.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-brand-900/10 bg-white p-7 shadow-soft">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-100 text-gold-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold text-brand-900">
                    Charte de respect
                  </h2>
                  <p className="text-sm text-ink-light">
                    Les engagements de chaque membre
                  </p>
                </div>
              </div>
              <ul className="space-y-3">
                {CHARTER.map((rule) => (
                  <li
                    key={rule}
                    className="flex items-start gap-3 rounded-2xl bg-cream-50 px-4 py-3 text-sm leading-relaxed text-ink"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-900 text-[10px] font-bold text-gold-400">
                      ✓
                    </span>
                    {rule}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl border border-brand-900/10 bg-brand-900 p-7 text-cream-50 shadow-card">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500 text-brand-950">
                    <Heart className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-xl font-bold">
                    Notre mission
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-brand-100/85">
                  Permettre aux hommes et aux femmes soninké de se rencontrer
                  dans le respect des traditions, de la Sunna et du Farata, en
                  vue d&apos;un mariage sérieux et béni. Chaque profil est
                  pensé pour inspirer confiance : photo protégée si vous le
                  souhaitez, messagerie interne, et partage de contact
                  uniquement d&apos;un commun accord.
                </p>
              </div>

              <div className="rounded-3xl border border-brand-900/10 bg-white p-7 shadow-soft">
                <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-brand-900">
                  <Lock className="h-4 w-4 text-gold-600" /> Vos données, votre
                  intimité
                </h3>
                <ul className="space-y-2.5 text-sm text-ink-light">
                  <li>• Aucun numéro WhatsApp affiché publiquement.</li>
                  <li>• Photo floutée ou visible sur demande, à votre choix.</li>
                  <li>
                    • Partage du numéro uniquement lorsque les deux membres
                    sont d&apos;accord.
                  </li>
                  <li>
                    • Aucune connexion Gmail ou réseau social obligatoire :
                    uniquement email et mot de passe.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden rounded-3xl border border-gold-200 bg-gold-50 p-8 text-center">
            <div className="pointer-events-none absolute inset-0 pattern-soninke opacity-50" />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-gold-700">
                Ha Bismillah
              </p>
              <h2 className="mx-auto mt-2 max-w-2xl font-display text-2xl font-bold text-brand-900 sm:text-3xl">
                Que cette plateforme soit le lien béni qui vous guidera vers
                votre moitié.
              </h2>
              {!isLoggedIn && (
                <Link
                  to="/onboarding"
                  className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-900 px-6 py-3.5 text-sm font-bold text-cream-50 shadow-soft transition-transform hover:-translate-y-0.5 hover:bg-brand-800"
                >
                  Rejoindre la famille SONINKARA
                </Link>
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
