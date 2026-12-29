import { defineHandler } from "nitro";
import { readBody, getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const query = getQuery(event);
  const userId = query.userId as string;

  if (!userId) {
    throw createError({ statusCode: 400, statusMessage: "userId requis" });
  }

  const body = await readBody<{
    first_name?: string;
    last_name?: string;
    age?: number;
    country?: string;
    city?: string;
    origin_village?: string;
    marital_status?: string;
    education?: string;
    profession?: string;
    religious_practice?: string;
    bio?: string;
    profile_photo_url?: string;
    photo_blurred?: boolean;
    photo_visible_on_request?: boolean;
    whatsapp_number?: string;
  }>(event);

  const [user] = await sql`
    UPDATE users
    SET
      first_name = COALESCE(${body.first_name}, first_name),
      last_name = COALESCE(${body.last_name}, last_name),
      age = COALESCE(${body.age}, age),
      country = COALESCE(${body.country}, country),
      city = COALESCE(${body.city}, city),
      origin_village = COALESCE(${body.origin_village}, origin_village),
      marital_status = COALESCE(${body.marital_status}, marital_status),
      education = COALESCE(${body.education}, education),
      profession = COALESCE(${body.profession}, profession),
      religious_practice = COALESCE(${body.religious_practice}, religious_practice),
      bio = COALESCE(${body.bio}, bio),
      profile_photo_url = COALESCE(${body.profile_photo_url}, profile_photo_url),
      photo_blurred = COALESCE(${body.photo_blurred}, photo_blurred),
      photo_visible_on_request = COALESCE(${body.photo_visible_on_request}, photo_visible_on_request),
      whatsapp_number = COALESCE(${body.whatsapp_number}, whatsapp_number),
      updated_at = NOW()
    WHERE id = ${userId}
    RETURNING id, email, first_name, last_name, gender, age, country, city, origin_village, marital_status, education, profession, religious_practice, bio, profile_photo_url, photo_blurred, photo_visible_on_request, is_verified, whatsapp_number, whatsapp_shared, updated_at
  `;

  if (!user) {
    throw createError({ statusCode: 404, statusMessage: "Utilisateur non trouvé" });
  }

  return { user };
});