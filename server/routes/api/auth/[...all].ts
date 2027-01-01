import { defineHandler } from "nitro";
import {
  createError,
  getRequestHeaders,
  getRequestURL,
  readRawBody,
} from "nitro/h3";
import { normalizeAuthCookieHeader } from "../../../utils/session";

const FORWARDED_REQUEST_HEADERS = new Set([
  "accept",
  "accept-language",
  "authorization",
  "content-type",
  "cookie",
  "origin",
  "referer",
  "user-agent",
  "x-forwarded-for",
]);

export default defineHandler(async (event) => {
  const url = getRequestURL(event);
  const method = event.method;
  const pathname = url.pathname;
  const upstreamPath = pathname.startsWith("/api/auth")
    ? pathname.slice("/api/auth".length) || "/"
    : pathname;

  const baseUrl = (process.env.NEON_AUTH_BASE_URL ?? "").replace(/\/+$/, "");
  if (!baseUrl) {
    throw createError({
      statusCode: 503,
      statusMessage:
        "Le service de connexion n'est pas configuré (variable NEON_AUTH_BASE_URL manquante).",
    });
  }
  const upstreamUrl = `${baseUrl}${upstreamPath}${url.search}`;

  const forwardedHeaders = new Headers();
  const incomingHeaders = getRequestHeaders(event);

  for (const [key, value] of Object.entries(incomingHeaders)) {
    const headerName = key.toLowerCase();

    if (!value || !FORWARDED_REQUEST_HEADERS.has(headerName)) {
      continue;
    }

    forwardedHeaders.set(headerName, value);
  }

  const cookieHeader = forwardedHeaders.get("cookie");
  if (cookieHeader) {
    const normalizedCookie = normalizeAuthCookieHeader(
      cookieHeader,
      url.protocol === "http:",
    );
    if (normalizedCookie) {
      forwardedHeaders.set("cookie", normalizedCookie);
    } else {
      forwardedHeaders.delete("cookie");
    }
  }

  let body: Buffer | undefined;
  if (method !== "GET" && method !== "HEAD") {
    body = await readRawBody(event, false);
  }

  const upstream = await fetch(upstreamUrl, {
    method,
    headers: forwardedHeaders,
    body: body as BodyInit | undefined,
    redirect: "manual",
  });

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    responseHeaders.append(key, value);
  });

  const setCookies = upstream.headers.getSetCookie?.() ?? [];
  for (let cookie of setCookies) {
    if (url.protocol === "http:") {
      cookie = cookie
        .replaceAll("__Secure-", "__Secure_")
        .replaceAll("__Host-", "__Host_");
      cookie = cookie
        .replaceAll("; Secure", "")
        .replaceAll(";Secure", "")
        .replaceAll("; Partitioned", "")
        .replaceAll(";Partitioned", "");
      cookie = cookie.replace(/;[ ]*Domain=[^;]*/gi, "");
      cookie = cookie
        .replaceAll("; SameSite=None", "; SameSite=Lax")
        .replaceAll(";SameSite=None", "; SameSite=Lax");
    }
    responseHeaders.append("set-cookie", cookie);
  }

  if (!upstream.ok) {
    // Certaines réponses d'erreur de la passerelle Neon Auth arrivent sans
    // corps JSON exploitable (page HTML, corps vide, statusText vide) : le SDK
    // afficherait alors « HTTP 404 » au membre. On normalise le corps pour
    // toujours renvoyer un message lisible.
    const raw = await upstream.text().catch(() => "");
    let payload: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        payload = parsed as Record<string, unknown>;
      }
    } catch {
      payload = null;
    }

    const rawMessage = payload?.message;
    const rawStatusMessage = payload?.statusMessage;
    const upstreamMessage =
      (typeof rawMessage === "string" ? rawMessage.trim() : "") ||
      (typeof rawStatusMessage === "string" ? rawStatusMessage.trim() : "");

    if (!upstreamMessage) {
      console.error(
        `[auth] réponse ${upstream.status} sans message pour ${method} ${upstreamPath}`,
      );
    }

    const message = upstreamMessage || "Le service de connexion a refusé la demande.";
    responseHeaders.set("content-type", "application/json; charset=utf-8");
    responseHeaders.delete("content-length");
    responseHeaders.delete("content-encoding");

    return new Response(
      JSON.stringify({
        ...(payload ?? {}),
        statusCode: upstream.status,
        message,
      }),
      {
        status: upstream.status,
        statusText: upstream.statusText || "Error",
        headers: responseHeaders,
      },
    );
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
});
