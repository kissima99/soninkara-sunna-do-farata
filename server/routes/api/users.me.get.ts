import { defineHandler } from "nitro";
import { getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const query = getQuery(event);
  const userId = query.userId as string;

  if (!userId) {
    throw createError({ statusCode: 400, statusMessage: "userId requis" });
  }

  const [user] = await sql`
    SELECT id, email, first_name, last_name, gender, age, country, city, origin_village, marital_status, education, profession, religious_practice, bio, profile_photo_url, photo_blurred, photo_visible_on_request, is_verified, whatsapp_number, whatsapp_shared, created_at
    FROM users WHERE id = ${userId}
  `;

  if (!user) {
    throw createError({ statusCode: 404, statusMessage: "Utilisateur non trouvé" });
  }

  return { user };
});