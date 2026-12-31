import { defineHandler } from "nitro";
import {
  createError,
  getRequestHeader,
  getRequestURL,
  readBody,
  type H3Event,
} from "nitro/h3";
import { mapProfile, requireSession, type Profile } from "../../utils/currentUser";
import { sql } from "../../utils/db";
import { logDiag } from "../../utils/diag";

type ProfileBody = {
  first_name?: string;
  last_name?: string;
  gender?: string;
  age?: number | string;
  country?: string;
  city?: string;
  origin_village?: string | null;
  phone?: string | null;
  whatsapp_number?: string | null;
  marital_status?: string;
  education?: string;
  profession?: string;
  religious_practice?: string;
  bio?: string | null;
  profile_photo_url?: string | null;
  photo_blurred?: boolean;
  photo_visible_on_request?: boolean;
};

function cleanText(value: unknown, max = 200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanOptional(value: unknown, max = 200): string | null {
  const text = cleanText(value, max);
  return text.length > 0 ? text : null;
}

// Seules les photos servies par l'application sont acceptées : on refuse toute
// URL externe pour éviter les images de pistage ou les contenus tiers.
const INTERNAL_PHOTO_RE =
  /^\/api\/photos\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(\?v=\d+)?$/i;

function cleanPhotoUrl(value: unknown): string | null {
  const text = cleanOptional(value, 2000);
  if (!text) return null;
  return INTERNAL_PHOTO_RE.test(text) ? text : null;
}

export default defineHandler(async (event) => {
  try {
    return await saveProfile(event);
  } catch (error) {
    const url = getRequestURL(event);
    console.error("[api/profile] Échec de l'enregistrement du profil :", error);
    logDiag("profile.post", {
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
      protocol: url.protocol,
      host: url.host,
      cookieNames: (getRequestHeader(event, "cookie") ?? "")
        .split(";")
        .map((part) => part.split("=")[0].trim())
        .filter(Boolean),
    });
    throw error;
  }
});

async function saveProfile(event: H3Event) {
  const session = await requireSession(event);
  const body = await readBody<ProfileBody>(event);

  if (!body) {
    throw createError({ statusCode: 400, statusMessage: "Données manquantes" });
  }

  const firstName = cleanText(body.first_name, 80);
  const lastName = cleanText(body.last_name, 80);
  const gender = body.gender === "Femme" ? "Femme" : body.gender === "Homme" ? "Homme" : "";
  const age = Number(body.age);
  const country = cleanText(body.country, 100);
  const city = cleanText(body.city, 100);
  const maritalStatus = cleanText(body.marital_status, 60);
  const education = cleanText(body.education, 120);
  const profession = cleanText(body.profession, 120);
  const religiousPractice = cleanText(body.religious_practice, 80);

  if (
    !firstName ||
    !lastName ||
    !gender ||
    !country ||
    !city ||
    !maritalStatus ||
    !education ||
    !profession ||
    !religiousPractice
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: "Merci de compléter tous les champs obligatoires",
    });
  }

  if (!Number.isInteger(age) || age < 18 || age > 99) {
    throw createError({
      statusCode: 400,
      statusMessage: "L'âge doit être compris entre 18 et 99 ans",
    });
  }

  const phone = cleanOptional(body.phone, 40);
  const whatsappNumber = cleanOptional(body.whatsapp_number, 40) ?? phone;
  const originVillage = cleanOptional(body.origin_village, 120);
  const bio = cleanOptional(body.bio, 2000);
  const profilePhotoUrl = cleanPhotoUrl(body.profile_photo_url);
  const photoBlurred = Boolean(body.photo_blurred);
  const photoVisibleOnRequest = Boolean(body.photo_visible_on_request);

  const [existing] = await sql`
    SELECT id
    FROM users
    WHERE auth_user_id = ${session.user.id}
    LIMIT 1
  `;

  const [profile] = existing
    ? await sql`
        UPDATE users SET
          auth_user_id = ${session.user.id},
          email = ${session.user.email},
          first_name = ${firstName},
          last_name = ${lastName},
          gender = ${gender},
          age = ${age},
          country = ${country},
          city = ${city},
          origin_village = ${originVillage},
          phone = ${phone},
          whatsapp_number = ${whatsappNumber},
          marital_status = ${maritalStatus},
          education = ${education},
          profession = ${profession},
          religious_practice = ${religiousPractice},
          bio = ${bio},
          profile_photo_url = ${profilePhotoUrl},
          photo_blurred = ${photoBlurred},
          photo_visible_on_request = ${photoVisibleOnRequest},
          onboarding_completed = true,
          updated_at = NOW()
        WHERE id = ${existing.id}
        RETURNING *
      `
    : await sql`
        INSERT INTO users (
          auth_user_id, email, first_name, last_name, gender, age,
          country, city, origin_village, phone, whatsapp_number,
          marital_status, education, profession, religious_practice,
          bio, profile_photo_url, photo_blurred, photo_visible_on_request,
          onboarding_completed
        ) VALUES (
          ${session.user.id}, ${session.user.email}, ${firstName}, ${lastName},
          ${gender}, ${age}, ${country}, ${city},
          ${originVillage}, ${phone}, ${whatsappNumber},
          ${maritalStatus}, ${education}, ${profession}, ${religiousPractice},
          ${bio}, ${profilePhotoUrl},
          ${photoBlurred}, ${photoVisibleOnRequest},
          true
        )
        ON CONFLICT (auth_user_id) DO UPDATE SET
          email = EXCLUDED.email,
          first_name = EXCLUDED.first_name,
          last_name = EXCLUDED.last_name,
          gender = EXCLUDED.gender,
          age = EXCLUDED.age,
          country = EXCLUDED.country,
          city = EXCLUDED.city,
          origin_village = EXCLUDED.origin_village,
          phone = EXCLUDED.phone,
          whatsapp_number = EXCLUDED.whatsapp_number,
          marital_status = EXCLUDED.marital_status,
          education = EXCLUDED.education,
          profession = EXCLUDED.profession,
          religious_practice = EXCLUDED.religious_practice,
          bio = EXCLUDED.bio,
          profile_photo_url = EXCLUDED.profile_photo_url,
          photo_blurred = EXCLUDED.photo_blurred,
          photo_visible_on_request = EXCLUDED.photo_visible_on_request,
          onboarding_completed = true,
          updated_at = NOW()
        RETURNING *
      `;

  return { profile: mapProfile(profile as Profile) };
}
