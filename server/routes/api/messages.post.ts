import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const body = await readBody<{
    senderId?: string;
    receiverId?: string;
    content?: string;
    whatsappShared?: boolean;
  }>(event);

  if (!body?.senderId || !body?.receiverId || !body?.content) {
    throw createError({ statusCode: 400, statusMessage: "Champs requis manquants" });
  }

  const [message] = await sql`
    INSERT INTO messages (sender_id, receiver_id, content, whatsapp_shared)
    VALUES (${body.senderId}, ${body.receiverId}, ${body.content}, ${body.whatsappShared || false})
    RETURNING id, sender_id, receiver_id, content, whatsapp_shared, created_at
  `;

  return { message };
});