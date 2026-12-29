import { defineHandler } from "nitro";
import { createError, getQuery } from "nitro/h3";
import { requireProfile } from "../../utils/currentUser";
import { sql } from "../../utils/db";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);
  const query = getQuery(event);
  const partnerId = typeof query.partnerId === "string" ? query.partnerId : "";

  if (!UUID_RE.test(partnerId)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Partenaire invalide",
    });
  }

  const messages = await sql`
    SELECT id, sender_id, receiver_id, content, whatsapp_shared, created_at
    FROM messages
    WHERE (sender_id = ${profile.id} AND receiver_id = ${partnerId})
       OR (sender_id = ${partnerId} AND receiver_id = ${profile.id})
    ORDER BY created_at ASC
  `;

  return { messages };
});
