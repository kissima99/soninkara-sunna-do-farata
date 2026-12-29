import { defineHandler } from "nitro";
import { createError, getRouterParam } from "nitro/h3";
import { requireProfile } from "../../../utils/currentUser";
import { sql } from "../../../utils/db";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);
  const id = getRouterParam(event, "id");

  if (!id || !UUID_RE.test(id)) {
    throw createError({ statusCode: 400, statusMessage: "Identifiant invalide" });
  }

  const [member] = await sql`
    SELECT
      id, first_name, last_name, gender, age, country, city, origin_village,
      marital_status, education, profession, religious_practice, bio,
      profile_photo_url, photo_blurred, photo_visible_on_request, is_verified,
      created_at
    FROM users
    WHERE id = ${id} AND onboarding_completed = true
  `;

  if (!member) {
    throw createError({ statusCode: 404, statusMessage: "Profil introuvable" });
  }

  const [share] = await sql`
    SELECT
      EXISTS(
        SELECT 1 FROM whatsapp_shares
        WHERE sharer_id = ${profile.id} AND recipient_id = ${id}
      ) AS me_shared,
      EXISTS(
        SELECT 1 FROM whatsapp_shares
        WHERE sharer_id = ${id} AND recipient_id = ${profile.id}
      ) AS partner_shared
  `;

  const mutual = Boolean(share?.me_shared && share?.partner_shared);

  return {
    profile: {
      ...member,
      photo_revealed:
        mutual &&
        Boolean(member.photo_blurred || member.photo_visible_on_request),
    },
    whatsapp: { mutual },
  };
});
