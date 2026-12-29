import { defineHandler } from "nitro";
import { createError, readBody } from "nitro/h3";
import { requireProfile } from "../../utils/currentUser";
import { sql } from "../../utils/db";
import { publish } from "../../utils/events";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);
  const body = await readBody<{ receiverId?: string; content?: string }>(event);

  const receiverId = body?.receiverId ?? "";
  const content = (body?.content ?? "").trim();

  if (!UUID_RE.test(receiverId) || receiverId === profile.id) {
    throw createError({
      statusCode: 400,
      statusMessage: "Destinataire invalide",
    });
  }

  if (!content || content.length > 2000) {
    throw createError({
      statusCode: 400,
      statusMessage: "Le message doit contenir entre 1 et 2000 caractères",
    });
  }

  const [receiver] = await sql`
    SELECT id FROM users WHERE id = ${receiverId} AND onboarding_completed = true
  `;
  if (!receiver) {
    throw createError({ statusCode: 404, statusMessage: "Destinataire introuvable" });
  }

  const [message] = await sql`
    INSERT INTO messages (sender_id, receiver_id, content)
    VALUES (${profile.id}, ${receiverId}, ${content})
    RETURNING id, sender_id, receiver_id, content, whatsapp_shared, created_at
  `;

  publish(receiverId, "message", {
    message,
    sender: {
      id: profile.id,
      first_name: profile.first_name,
      last_name: profile.last_name,
    },
  });

  return { message };
});
