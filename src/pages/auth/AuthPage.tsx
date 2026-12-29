import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AuthView } from "@neondatabase/auth/react";
import { Logo } from "@/components/brand/Logo";
import { Heart, ShieldCheck, Sparkles } from "lucide-react";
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

type ResetNotice = "success" | "invalid" | null;

export default function AuthPage() {
  const { path = "sign-in" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [resetNotice, setResetNotice] = useState<ResetNotice>(null);

  // After a successful password reset, the reset form navigates back to the
  // sign-in view with the (now useless) reset token still in the URL. Show a
  // confirmation banner and clean the query string so the member can sign in
  // again with their email and their new password.
  useEffect(() => {
    if (path !== "sign-in") {
      setResetNotice(null);
      return;
    }

    const token = searchParams.get("token");
    const error = searchParams.get("error");
    if (!token && !error) return;

    setResetNotice(error === "INVALID_TOKEN" ? "invalid" : token ? "success" : null);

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

            {path === "sign-in" && resetNotice === "success" && (
              <div
                role="status"
                data-testid="reset-success-banner"
                className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
              >
                Mot de passe réinitialisé avec succès. Connectez-vous avec
                votre email et votre nouveau mot de passe.
              </div>
            )}

            {path === "sign-in" && resetNotice === "invalid" && (
              <div
                role="alert"
                data-testid="reset-invalid-banner"
                className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
              >
                Votre lien de réinitialisation a expiré ou n&apos;est pas
                valide.{" "}
                <Link
                  to="/auth/forgot-password"
                  className="font-semibold underline"
                >
                  Demander un nouveau lien
                </Link>
                .
              </div>
            )}

            <AuthView path={path} redirectTo="/" />
          </div>

          {path === "reset-password" && (
            <p className="mt-4 text-center text-sm text-ink-light">
              Lien expiré ou invalide ?{" "}
              <Link
                to="/auth/forgot-password"
                className="font-semibold text-gold-700 hover:underline"
              >
                Demander un nouveau lien
              </Link>
            </p>
          )}

          <p className="mt-5 text-center text-sm text-ink-light">
            Nouveau membre ?{" "}
            <Link
              to="/onboarding"
              className="font-semibold text-gold-700 hover:underline"
            >
              Créer mon profil
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
