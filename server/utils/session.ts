import { createError } from "nitro/h3";
import { logDiag } from "./diag";

const AUTH_TIMEOUT_MS = 8_000;

export type Session = {
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
  };
} | null;

function getAuthBaseUrl(): string {
  return (process.env.NEON_AUTH_BASE_URL ?? "").replace(/\/+$/, "");
}

function describeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      cause:
        error.cause instanceof Error
          ? `${error.cause.name}: ${error.cause.message}`
          : error.cause
            ? String(error.cause)
            : undefined,
    };
  }
  return { value: String(error) };
}

function restoreUpstreamCookieName(name: string): string {
  if (name.startsWith("__Secure_")) {
    return `__Secure-${name.slice("__Secure_".length)}`;
  }
  if (name.startsWith("__Host_")) {
    return `__Host-${name.slice("__Host_".length)}`;
  }
  return name;
}

export function normalizeAuthCookieHeader(
  cookieHeader: string,
  isHttp: boolean,
): string {
  const parsed = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const separator = part.indexOf("=");
      const name = (separator === -1 ? part : part.slice(0, separator)).trim();
      const value = separator === -1 ? "" : part.slice(separator + 1);
      return { name, value };
    });

  if (!isHttp) {
    // Aperçu en HTTPS : les cookies réécrits pour l'aperçu local ne sont pas valides.
    return parsed
      .filter(
        ({ name }) =>
          !name.startsWith("__Secure_") && !name.startsWith("__Host_"),
      )
      .map(({ name, value }) => `${name}=${value}`)
      .join("; ");
  }

  // Aperçu en HTTP (localhost) : Chrome accepte les cookies « Secure » sur
  // http://localhost et les renvoie avec leur nom d'origine (__Secure-…).
  // Il faut donc accepter les deux variantes, en préférant celle réécrite par
  // l'aperçu (__Secure_…) quand les deux existent pour un même cookie.
  const result: string[] = [];
  const seenNames = new Set<string>();

  const add = (name: string, value: string) => {
    if (seenNames.has(name)) return;
    seenNames.add(name);
    result.push(`${name}=${value}`);
  };

  for (const { name, value } of parsed) {
    if (name.startsWith("__Secure_") || name.startsWith("__Host_")) {
      add(restoreUpstreamCookieName(name), value);
    }
  }
  for (const { name, value } of parsed) {
    if (name.startsWith("__Secure_") || name.startsWith("__Host_")) continue;
    add(name, value);
  }

  return result.join("; ");
}

async function fetchSession(
  baseUrl: string,
  cookie: string,
): Promise<{ res: Response | null; error: unknown }> {
  try {
    const res = await fetch(`${baseUrl}/get-session`, {
      headers: { cookie },
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    });
    return { res, error: null };
  } catch (error) {
    return { res: null, error };
  }
}

export async function getSessionFromCookie(
  cookieHeader: string | null,
  isHttp: boolean,
): Promise<Session> {
  if (!cookieHeader) return null;

  const cookie = normalizeAuthCookieHeader(cookieHeader, isHttp);
  if (!cookie) return null;

  const baseUrl = getAuthBaseUrl();
  if (!baseUrl) {
    logDiag("session.missing-env", {
      hasAuthBaseUrl: false,
      hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
    });
    throw createError({
      statusCode: 503,
      statusMessage:
        "Le service de connexion n'est pas configuré (variable NEON_AUTH_BASE_URL manquante).",
    });
  }

  // Une coupure réseau ponctuelle vers Neon Auth ne doit pas produire d'erreur 500 :
  // on retente une fois, puis on renvoie une erreur 503 explicite si le service reste injoignable.
  let attempt = await fetchSession(baseUrl, cookie);
  if (!attempt.res) attempt = await fetchSession(baseUrl, cookie);
  if (!attempt.res) {
    logDiag("session.fetch-failed", {
      error: describeError(attempt.error),
      baseUrlHost: baseUrl.replace(/^https?:\/\//, "").split("/")[0],
    });
    throw createError({
      statusCode: 503,
      statusMessage:
        "Le service de connexion est momentanément indisponible. Merci de réessayer dans un instant.",
    });
  }

  if (!attempt.res.ok) {
    const body = await attempt.res.text().catch(() => "");
    logDiag("session.upstream-error", {
      status: attempt.res.status,
      body: body.slice(0, 500),
    });
    return null;
  }

  const text = await attempt.res.text().catch(() => "");
  try {
    const session = JSON.parse(text) as Session;
    if (!session?.user) {
      logDiag("session.empty", {
        body: text.slice(0, 500),
      });
    }
    return session?.user ? session : null;
  } catch (error) {
    logDiag("session.parse-error", {
      error: describeError(error),
      body: text.slice(0, 500),
    });
    return null;
  }
}
