import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { authClient, useAuthSession } from "@/lib/auth-client";
import {
  frenchAuthErrorMessage,
  isEmailNotVerifiedError,
  type AuthApiError,
} from "@/lib/auth-errors";

type SignInResult = {
  data?: { user?: { emailVerified?: boolean } } | null;
  error?: AuthApiError | null;
};

const authApi = authClient as unknown as {
  signIn: {
    email: (input: {
      email: string;
      password: string;
      rememberMe?: boolean;
    }) => Promise<SignInResult>;
  };
};

type Feedback = { tone: "error" | "success"; text: string };

export function SignInForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const { refetch: refetchSession } = useAuthSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(
    searchParams.get("verified") === "1"
      ? {
          tone: "success",
          text: "Votre adresse email est vérifiée. Vous pouvez maintenant vous connecter.",
        }
      : null,
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail || password.length === 0) {
      setFeedback({
        tone: "error",
        text: "Veuillez saisir votre email et votre mot de passe.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await authApi.signIn.email({
        email: cleanEmail,
        password,
      });
      if (result?.error) throw result.error;

      await refetchSession?.();
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      navigate("/", { replace: true });
    } catch (error) {
      const apiError = error as AuthApiError;

      // Compte créé mais email non vérifié : on emmène le membre sur la page
      // du code de vérification, qui renvoie automatiquement un nouveau code.
      if (isEmailNotVerifiedError(apiError)) {
        navigate(
          `/auth/verify-email?email=${encodeURIComponent(cleanEmail)}&next=${encodeURIComponent("/")}&autosend=1`,
          { replace: true },
        );
        return;
      }

      setFeedback({ tone: "error", text: frenchAuthErrorMessage(apiError) });
      setPassword("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="signin-email">Adresse email</label>
        <input
          id="signin-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="vous@exemple.com"
          disabled={submitting}
          required
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="signin-password">Mot de passe</label>
          <Link
            to="/auth/forgot-password"
            className="text-sm font-semibold text-gold-700 hover:underline"
          >
            Mot de passe oublié ?
          </Link>
        </div>
        <input
          id="signin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Votre mot de passe"
          disabled={submitting}
          required
        />
      </div>

      {feedback && (
        <p
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "text-sm font-medium text-red-700"
              : "text-sm font-medium text-emerald-700"
          }
        >
          {feedback.text}
        </p>
      )}

      <button type="submit" disabled={submitting}>
        {submitting ? "Connexion..." : "Se connecter"}
      </button>
    </form>
  );
}
