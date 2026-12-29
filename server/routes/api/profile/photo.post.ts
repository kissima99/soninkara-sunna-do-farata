import { defineHandler } from "nitro";
import {
  createError,
  getRequestHeader,
  readRawBody,
  type H3Event,
} from "nitro/h3";
import {
  mapProfile,
  requireProfile,
  type Profile,
} from "../../../utils/currentUser";
import { sql } from "../../../utils/db";
import { logDiag } from "../../../utils/diag";

const MAX_BYTES = 8 * 1024 * 1024;

function sniffMime(bytes: Buffer): string | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (bytes.length >= 6 && bytes.subarray(0, 4).toString("ascii") === "GIF8") {
    return "image/gif";
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  if (bytes.length >= 12 && bytes.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = bytes.subarray(8, 12).toString("ascii");
    if (/heic|heix|hevc|mif1|msf1/i.test(brand)) return "image/heic";
    if (/avif/i.test(brand)) return "image/avif";
  }
  if (bytes.length >= 12 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "image/bmp";
  }
  const head = bytes.subarray(0, 256).toString("utf8").trimStart();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) {
    return "image/svg+xml";
  }
  return null;
}

export default defineHandler(async (event) => {
  try {
    return await uploadPhoto(event);
  } catch (error) {
    console.error("[api/profile/photo] Échec de l'envoi de la photo :", error);
    logDiag("profile/photo.post", {
      error:
        error instanceof Error
          ? {
              name: error.name,
              message: error.message,
              stack: error.stack?.slice(0, 3000),
              cause:
                error.cause instanceof Error
                  ? `${error.cause.name}: ${error.cause.message}`
                  : error.cause
                    ? String(error.cause)
                    : undefined,
            }
          : String(error),
      cookie: (getRequestHeader(event, "cookie") ?? "").slice(0, 800),
    });
    throw error;
  }
});

async function uploadPhoto(event: H3Event) {
  const { profile } = await requireProfile(event);

  const rawBody = await readRawBody(event, false);
  if (!rawBody || rawBody.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Aucune photo reçue.",
    });
  }
  const body = Buffer.from(rawBody);
  if (body.length > MAX_BYTES) {
    throw createError({
      statusCode: 413,
      statusMessage: "Photo trop volumineuse (8 Mo maximum).",
    });
  }

  const headerMime = (getRequestHeader(event, "content-type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();

  let mimeType = sniffMime(body) ?? null;
  if (!mimeType && headerMime.startsWith("image/")) {
    mimeType = headerMime === "image/jpg" ? "image/jpeg" : headerMime;
  }

  if (!mimeType) {
    throw createError({
      statusCode: 415,
      statusMessage:
        "Format de photo non reconnu. Choisissez une image (JPG, PNG, WEBP, HEIC…).",
    });
  }

  const base64 = body.toString("base64");

  await sql`
    INSERT INTO profile_photos (user_id, mime_type, data, updated_at)
    VALUES (${profile.id}, ${mimeType}, decode(${base64}, 'base64'), NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      mime_type = EXCLUDED.mime_type,
      data = EXCLUDED.data,
      updated_at = NOW()
  `;

  const photoUrl = `/api/photos/${profile.id}?v=${Date.now()}`;
  const [updated] = await sql`
    UPDATE users
    SET profile_photo_url = ${photoUrl}, updated_at = NOW()
    WHERE id = ${profile.id}
    RETURNING *
  `;

  return {
    profile: mapProfile(updated as Profile),
    profile_photo_url: photoUrl,
  };
}
