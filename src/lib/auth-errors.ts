export type AuthApiError = {
  message?: string;
  code?: string;
  status?: number;
};

/** L'email du compte n'a pas encore été vérifié (code OTP en attente). */
export function isEmailNotVerifiedError(error?: AuthApiError | null): boolean {
  if (!error) return false;
  const code = (error.code ?? "").toLowerCase();
  const message = (error.message ?? "").toLowerCase();
  return (
    code.includes("email_not_verified") ||
    code.includes("emailnotverified") ||
    message.includes("email not verified") ||
    message.includes("not verified")
  );
}

/** Traduit une erreur du service d'authentification en message clair. */
export function frenchAuthErrorMessage(error?: AuthApiError | null): string {
  const code = (error?.code ?? "").toLowerCase();
  const message = (error?.message ?? "").toLowerCase();
  const status = error?.status ?? 0;

  if (isEmailNotVerifiedError(error)) {
    return "Votre adresse email n'est pas encore vérifiée : saisissez le code reçu par email.";
  }
  if (
    code.includes("invalid_credentials") ||
    message.includes("invalid email or password") ||
    message.includes("invalid password")
  ) {
    return "Email ou mot de passe incorrect.";
  }
  if (code.includes("user_not_found") || message.includes("user not found")) {
    return "Aucun compte trouvé avec cet email.";
  }
  if (
    code.includes("user_already_exists") ||
    message.includes("already exists") ||
    message.includes("already registered")
  ) {
    return "Un compte existe déjà avec cet email.";
  }
  if (code.includes("invalid") && message.includes("token")) {
    return "Code invalide ou expiré. Demandez un nouveau code.";
  }
  if (
    status === 429 ||
    message.includes("too many") ||
    message.includes("rate limit")
  ) {
    return "Trop de tentatives. Merci de réessayer dans un instant.";
  }
  if (status === 404 || message.includes("http 404")) {
    return "Le service de connexion est momentanément indisponible. Merci de réessayer dans un instant.";
  }
  if (status >= 500) {
    return "Le service de connexion rencontre un problème. Merci de réessayer dans un instant.";
  }
  return "L'opération a échoué. Merci de réessayer dans un instant.";
}
