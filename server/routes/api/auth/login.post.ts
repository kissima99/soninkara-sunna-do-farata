import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const body = await readBody<{ email?: string; password?: string }>(event);

  if (!body?.email || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: "Email et mot de passe requis" });
  }

  const [user] = await sql`
    SELECT id, email, first_name, last_name, gender, age, country, city, origin_village, marital_status, education, profession, religious_practice, bio, profile_photo_url, photo_blurred, photo_visible_on_request, is_verified, whatsapp_number, whatsapp_shared
    FROM users WHERE email = ${body.email} AND password_hash = ${body.password}
  `;

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: "Email ou mot de passe incorrect" });
  }

  return { user };
});