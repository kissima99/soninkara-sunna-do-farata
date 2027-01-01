import { Link, useNavigate } from "react-router-dom";
import { NeonAuthUIProvider } from "@neondatabase/auth/react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

// Le client Neon Auth renvoie ses erreurs en anglais : traduction française.
const TOAST_TRANSLATIONS: Record<string, string> = {
  "Invalid or expired session token":
    "Lien de réinitialisation invalide ou expiré. Demandez un nouveau lien.",
  "Invalid email or password": "Email ou mot de passe incorrect.",
  "Session has expired": "Votre session a expiré, merci de vous reconnecter.",
  "No active session found": "Aucune session active, merci de vous connecter.",
  "User not found": "Aucun compte trouvé avec cet email.",
  "User already exists": "Un compte existe déjà avec cet email.",
  "Email address already registered":
    "Un compte existe déjà avec cet email.",
  "Email verification required": "Vérification de l'email requise.",
  "Email not verified":
    "Votre adresse email n'est pas encore vérifiée : saisissez le code reçu par email.",
  "Invalid request parameters": "Requête invalide. Vérifiez les champs saisis.",
  "Password does not meet security requirements":
    "Le mot de passe ne respecte pas les critères de sécurité (8 caractères minimum).",
  "Invalid email address format": "Adresse email invalide.",
  "Too many requests": "Trop de tentatives. Merci de réessayer plus tard.",
  "Too many email requests":
    "Trop d'emails envoyés. Merci de réessayer plus tard.",
  "An unexpected error occurred":
    "Une erreur inattendue est survenue. Merci de réessayer.",
  "Internal server error": "Erreur serveur. Merci de réessayer.",
  "An unknown error occurred":
    "Une erreur inconnue est survenue. Merci de réessayer.",
};

function showTranslatedToast({
  variant = "default",
  message,
}: {
  variant?: "default" | "success" | "error" | "info" | "warning";
  message?: string;
}) {
  if (!message) return;
  const trimmed = message.trim();
  // Erreurs techniques du SDK (« HTTP 404 », « HTTP 500 »…) : jamais affichées
  // telles quelles au membre.
  const httpError = /^HTTP\s+(\d{3})/i.exec(trimmed);
  const text =
    TOAST_TRANSLATIONS[trimmed] ??
    (httpError
      ? `Le service d'authentification a renvoyé une erreur ${httpError[1]}. Merci de réessayer dans un instant.`
      : trimmed);
  if (variant === "default") toast(text);
  else toast[variant](text);
}

const FRENCH_LOCALIZATION = {
  APP: "SONINKARA SUNNA DO FARATA",
  EMAIL: "Adresse email",
  EMAIL_PLACEHOLDER: "vous@exemple.com",
  EMAIL_DESCRIPTION: "Saisissez l'adresse email associée à votre compte.",
  EMAIL_REQUIRED: "L'adresse email est requise",
  EMAIL_INSTRUCTIONS: "Merci de saisir une adresse email valide.",
  PASSWORD: "Mot de passe",
  PASSWORD_PLACEHOLDER: "Votre mot de passe",
  PASSWORD_REQUIRED: "Le mot de passe est requis",
  SIGN_IN: "Connexion",
  SIGN_IN_ACTION: "Se connecter",
  SIGN_IN_DESCRIPTION: "Connectez-vous pour retrouver la communauté.",
  SIGN_OUT: "Déconnexion",
  SIGN_UP: "Inscription",
  SIGN_UP_ACTION: "Créer un compte",
  SIGN_UP_DESCRIPTION: "Créez votre compte pour rejoindre la communauté.",
  DONT_HAVE_AN_ACCOUNT: "Pas encore de compte ?",
  ALREADY_HAVE_AN_ACCOUNT: "Vous avez déjà un compte ?",
  FORGOT_PASSWORD: "Mot de passe oublié",
  FORGOT_PASSWORD_LINK: "Mot de passe oublié ?",
  FORGOT_PASSWORD_ACTION: "Envoyer le lien de réinitialisation",
  FORGOT_PASSWORD_DESCRIPTION:
    "Saisissez votre email pour recevoir un lien de réinitialisation.",
  FORGOT_PASSWORD_EMAIL:
    "Consultez votre boîte email pour le lien de réinitialisation.",
  RESET_PASSWORD: "Réinitialiser le mot de passe",
  RESET_PASSWORD_ACTION: "Enregistrer le nouveau mot de passe",
  RESET_PASSWORD_DESCRIPTION: "Saisissez votre nouveau mot de passe ci-dessous.",
  RESET_PASSWORD_SUCCESS: "Mot de passe réinitialisé avec succès.",
  NEW_PASSWORD: "Nouveau mot de passe",
  NEW_PASSWORD_PLACEHOLDER: "Nouveau mot de passe",
  NEW_PASSWORD_REQUIRED: "Le nouveau mot de passe est requis",
  CONFIRM_PASSWORD: "Confirmer le mot de passe",
  CONFIRM_PASSWORD_PLACEHOLDER: "Confirmer le mot de passe",
  CONFIRM_PASSWORD_REQUIRED: "Merci de confirmer le mot de passe",
  PASSWORDS_DO_NOT_MATCH: "Les mots de passe ne correspondent pas",
  REMEMBER_ME: "Se souvenir de moi",
  CONTINUE: "Continuer",
  CANCEL: "Annuler",
  SAVE: "Enregistrer",
  NAME: "Nom",
  NAME_PLACEHOLDER: "Votre nom",
  NAME_REQUIRED: "Le nom est requis",
  SEND_VERIFICATION_CODE: "Envoyer le code de vérification",
  RESEND_CODE: "Renvoyer le code",
  CODE: "Code",
  OPTIONAL_BRACKETS: "(Optionnel)",
  IS_REQUIRED: "est requis",
  IS_INVALID: "est invalide",
  GO_BACK: "Retour",
  SIGN_UP_EMAIL: "Consultez votre email pour le lien de vérification.",
  USER_NOT_FOUND: "Utilisateur introuvable",
  FAILED_TO_CREATE_USER: "Impossible de créer le compte",
  FAILED_TO_CREATE_SESSION: "Impossible de créer la session",
  INVALID_PASSWORD: "Mot de passe incorrect",
  INVALID_EMAIL: "Adresse email invalide",
  INVALID_EMAIL_OR_PASSWORD: "Email ou mot de passe incorrect",
  EMAIL_NOT_VERIFIED: "Adresse email non vérifiée",
  PASSWORD_TOO_SHORT: "Mot de passe trop court (8 caractères minimum)",
  PASSWORD_TOO_LONG: "Mot de passe trop long",
  USER_ALREADY_EXISTS: "Un compte existe déjà avec cet email",
  SESSION_EXPIRED: "Session expirée, merci de vous reconnecter.",
  INVALID_TOKEN: "Lien de réinitialisation invalide ou expiré. Demandez un nouveau lien.",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  // Lien de réinitialisation envoyé par email : doit pointer vers notre app.
  const appOrigin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <NeonAuthUIProvider
      authClient={authClient as never}
      defaultTheme="light"
      baseURL={appOrigin}
      credentials={{ forgotPassword: true }}
      localization={FRENCH_LOCALIZATION}
      toast={showTranslatedToast}
      navigate={(href) => navigate(href)}
      replace={(href) => navigate(href, { replace: true })}
      Link={({ href, ...props }) => <Link to={href} {...props} />}
    >
      {children}
    </NeonAuthUIProvider>
  );
}
