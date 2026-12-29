import { Link, useNavigate } from "react-router-dom";
import { NeonAuthUIProvider } from "@neondatabase/auth/react";
import { authClient } from "@/lib/auth-client";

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
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const baseURL =
    typeof window !== "undefined" ? window.location.origin : "";

  return (
    <NeonAuthUIProvider
      authClient={authClient as never}
      baseURL={baseURL}
      defaultTheme="light"
      credentials={{ forgotPassword: true }}
      localization={FRENCH_LOCALIZATION}
      navigate={(href) => navigate(href)}
      replace={(href) => navigate(href, { replace: true })}
      Link={({ href, ...props }) => <Link to={href} {...props} />}
    >
      {children}
    </NeonAuthUIProvider>
  );
}
