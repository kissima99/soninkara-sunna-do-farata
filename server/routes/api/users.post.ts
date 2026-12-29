import { defineHandler } from "nitro";
import { readBody, createError } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const body = await readBody<{
    email?: string;
    phone?: string;
    password?: string;
    first_name?: string;
    last_name?: string;
    gender?: string;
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

  if (!body?.email || !body?.password || !body?.first_name || !body?.last_name || !body?.gender || !body?.age) {
    throw createError({ statusCode: 400, statusMessage: "Champs requis manquants" });
  }

  const existing = await sql`SELECT id FROM users WHERE email = ${body.email}`;
  if (existing.length > 0) {
    throw createError({ statusCode: 409, statusMessage: "Cet email est déjà utilisé" });
  }

  const [user] = await sql`
    INSERT INTO users (email, phone, password_hash, first_name, last_name, gender, age, country, city, origin_village, marital_status, education, profession, religious_practice, bio, profile_photo_url, photo_blurred, photo_visible_on_request, whatsapp_number)
    VALUES (${body.email}, ${body.phone || null}, ${body.password}, ${body.first_name}, ${body.last_name}, ${body.gender}, ${body.age}, ${body.country || ''}, ${body.city || ''}, ${body.origin_village || null}, ${body.marital_status || 'Célibataire'}, ${body.education || ''}, ${body.profession || ''}, ${body.religious_practice || ''}, ${body.bio || null}, ${body.profile_photo_url || null}, ${body.photo_blurred || false}, ${body.photo_visible_on_request || false}, ${body.whatsapp_number || null})
    RETURNING id, email, first_name, last_name, gender, age, country, city, origin_village, marital_status, education, profession, religious_practice, bio, profile_photo_url, photo_blurred, photo_visible_on_request, is_verified, whatsapp_number, whatsapp_shared, created_at
  `;

  return { user };
});