import { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AuthView } from "@neondatabase/auth/react";
import { Logo } from "@/components/brand/Logo";
import { Heart, ShieldCheck, Sparkles } from "lucide-react";
import { SignInForm } from "./SignInForm";
import "./auth.css";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "sign-in": {
    title: "Bon retour parmi nous",
    subtitle: "Connectez-vous pour retrouver les membres de la communauté.",
  },
  "forgot-password": {
    title: "Mot de passe oublié",
    subtitle: "Recevez un lien sécurisé pour réinitialiser votre mot de passe.",
  },
  "reset-password": {
    title: "Nouveau mot de passe",
    subtitle: "Choisissez un nouveau mot de passe pour votre compte.",
  },
};

export default function AuthPage() {
  const { path = "sign-in" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Après une réinitialisation (ou un lien expiré), le SDK redirige vers la
  // connexion en conservant `token` / `error` dans l'URL : on nettoie.
  useEffect(() => {
    if (path !== "sign-in") return;
    if (!searchParams.has("token") && !searchParams.has("error")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("token");
    next.delete("error");
    setSearchParams(next, { replace: true });
  }, [path, searchParams, setSearchParams]);

  const copy = TITLES[path] ?? {
    title: "Espace membre",
    subtitle: "Accédez à votre espace SONINKARA SUNNA DO FARATA.",
  };

  return (
    <div className="auth-shell">
      <aside className="auth-hero">
        <Logo variant="light" />
        <div className="relative z-10 max-w-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
            Mariage sérieux · Sunna &amp; Farata
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight">
            Le lien béni qui mène vers votre moitié.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-brand-100/85">
            Une communauté soninké mondiale, respectueuse et bienveillante, où
            chaque rencontre se fait dans la pudeur et la confiance.
          </p>
        </div>
        <div className="relative z-10 space-y-3 text-sm text-brand-100/90">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-gold-400" /> Profils vérifiés et
            charte de respect
          </div>
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-gold-400" /> Photo floutée possible
            par pudeur
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gold-400" /> WhatsApp partagé
            uniquement d&apos;un commun accord
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-panel">
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo />
          </div>

          <div className="auth-card">
            <div className="mb-5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-600">
                Ha Bismillah
              </p>
              <h2 className="mt-1 text-2xl font-bold">{copy.title}</h2>
              <p className="mt-1 text-sm text-ink-light">{copy.subtitle}</p>
            </div>

            {path === "sign-in" ? (
              <SignInForm />
            ) : (
              <AuthView path={path} redirectTo="/" />
            )}
          </div>

          {path === "sign-in" && (
            <p className="mt-4 text-center text-sm text-ink-light">
              Votre email n&apos;est pas encore vérifié ?{" "}
              <Link
                to="/auth/verify-email"
                className="font-semibold text-gold-700 hover:underline"
              >
                Recevoir le code de vérification
              </Link>
            </p>
          )}

          {path === "reset-password" && (
            <p className="mt-4 text-center text-sm text-ink-light">
              Lien expiré ?{" "}
              <Link
                to="/auth/forgot-password"
                className="font-semibold text-gold-700 hover:underline"
              >
                Recevoir un nouveau lien
              </Link>
            </p>
          )}

          <p className="mt-5 text-center text-sm text-ink-light">
            {path === "forgot-password" || path === "reset-password" ? (
              <Link
                to="/auth/sign-in"
                className="font-semibold text-gold-700 hover:underline"
              >
                Retour à la connexion
              </Link>
            ) : (
              <>
                Nouveau membre ?{" "}
                <Link
                  to="/onboarding"
                  className="font-semibold text-gold-700 hover:underline"
                >
                  Créer mon profil
                </Link>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
