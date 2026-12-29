import { defineHandler } from "nitro";
import { createError, getRequestHeader, getRequestURL } from "nitro/h3";
import { getSessionFromCookie } from "../utils/session";
import { logDiag } from "../utils/diag";

const PUBLIC_PREFIXES = ["/api/auth/", "/auth/"];

export default defineHandler(async (event) => {
  const url = getRequestURL(event);
  const pathname = url.pathname;

  if (PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return;
  }

  if (!pathname.startsWith("/api/")) {
    return;
  }

  const cookie = getRequestHeader(event, "cookie") ?? null;
  const session = await getSessionFromCookie(
    cookie,
    url.protocol === "http:",
  );

  if (!session?.user) {
    logDiag("auth.middleware-401", {
      pathname,
      isHttp: url.protocol === "http:",
      cookieNames: (cookie ?? "")
        .split(";")
        .map((part) => part.split("=")[0].trim())
        .filter(Boolean),
      cookieLength: (cookie ?? "").length,
    });
    throw createError({ statusCode: 401, statusMessage: "Non authentifié" });
  }

  event.context.userId = session.user.id;
});
