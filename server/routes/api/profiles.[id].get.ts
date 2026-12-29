import { defineHandler } from "nitro";
import { getRouterParam } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const id = getRouterParam(event, "id");

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "ID requis" });
  }

  const [profile] = await sql`
    SELECT id, first_name, last_name, gender, age, country, city, origin_village, marital_status, education, profession, religious_practice, bio, profile_photo_url, photo_blurred, photo_visible_on_request, is_verified, whatsapp_shared
    FROM users WHERE id = ${id}
  `;

  if (!profile) {
    throw createError({ statusCode: 404, statusMessage: "Profil non trouvé" });
  }

  return { profile };
});