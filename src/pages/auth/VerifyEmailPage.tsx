import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { MailCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Logo } from "@/components/brand/Logo";
import { Heart, ShieldCheck, Sparkles } from "lucide-react";
import "./auth.css";

const authApi = authClient as unknown as {
  emailOtp: {
    verifyEmail: (input: { email: string; otp: string }) => Promise<{
      data?: { session?: unknown } | null;
      error?: { message?: string } | null;
    }>;
  };
  sendVerificationEmail: (input: {
    email: string;
    callbackURL: string;
  }) => Promise<{ error?: { message?: string } | null }>;
};

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const emailFromQuery = searchParams.get("email") ?? "";
  const nextParam = searchParams.get("next") ?? "";
  const nextPath = nextParam.startsWith("/") ? nextParam : "/";

  const [email, setEmail] = useState(emailFromQuery);
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (event: FormEvent) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || otp.trim().length === 0) {
      setMessage({
        tone: "error",
        text: "Veuillez saisir votre email et le code reçu.",
      });
      return;
    }

    setVerifying(true);
    setMessage(null);
    try {
      const result = await authApi.emailOtp.verifyEmail({
        email: cleanEmail,
        otp: otp.trim(),
      });
      if (result?.error) {
        throw new Error(result.error.message ?? "");
      }
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      navigate(nextPath, { replace: true });
    } catch {
      setMessage({
        tone: "error",
        text: "Code invalide ou expiré. Vérifiez le code reçu par email ou demandez un nouveau code.",
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setMessage({
        tone: "error",
        text: "Veuillez d'abord indiquer votre adresse email.",
      });
      return;
    }

    setResending(true);
    setMessage(null);
    try {
      const result = await authApi.sendVerificationEmail({
        email: cleanEmail,
        callbackURL: `${location.pathname}?email=${encodeURIComponent(cleanEmail)}`,
      });
      if (result?.error) {
        throw new Error(result.error.message ?? "");
      }
      setMessage({
        tone: "success",
        text: "Un nouveau code de vérification vient de vous être envoyé.",
      });
    } catch {
      setMessage({
        tone: "error",
        text: "Impossible d'envoyer le code pour le moment. Merci de réessayer.",
      });
    } finally {
      setResending(false);
    }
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
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-100 text-gold-700">
                <MailCheck className="h-6 w-6" />
              </span>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-600">
                Ha Bismillah
              </p>
              <h2 className="mt-1 text-2xl font-bold">
                Vérifiez votre adresse email
              </h2>
              <p className="mt-1 text-sm text-ink-light">
                Saisissez le code de vérification à 6 chiffres reçu par email
                pour sécuriser votre compte.
              </p>
            </div>

            <form onSubmit={handleVerify} noValidate>
              <div>
                <label htmlFor="verify-email">Adresse email</label>
                <input
                  id="verify-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="vous@exemple.com"
                  required
                />
              </div>
              <div>
                <label htmlFor="verify-otp">Code de vérification</label>
                <input
                  id="verify-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                  placeholder="Ex : 123456"
                  required
                />
              </div>

              {message && (
                <p
                  role="status"
                  className={
                    message.tone === "success"
                      ? "text-sm font-medium text-emerald-700"
                      : "text-sm font-medium text-red-700"
                  }
                >
                  {message.text}
                </p>
              )}

              <button type="submit" disabled={verifying}>
                {verifying ? "Vérification..." : "Vérifier mon email"}
              </button>
            </form>

            <div className="mt-4 space-y-3 text-center">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="text-sm font-semibold text-gold-700 hover:underline disabled:opacity-60"
              >
                {resending
                  ? "Envoi en cours..."
                  : "Renvoyer le code de vérification"}
              </button>
              <p className="text-xs text-ink-light">
                Le code est valable 15 minutes. Pensez à vérifier vos courriers
                indésirables.
              </p>
              {nextParam.startsWith("/") && (
                <p className="text-xs">
                  <Link
                    to={nextPath}
                    className="font-semibold text-gold-700 hover:underline"
                  >
                    Vérifier plus tard — continuer
                  </Link>
                </p>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-ink-light">
            <Link
              to="/auth/sign-in"
              className="font-semibold text-gold-700 hover:underline"
            >
              Retour à la connexion
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
