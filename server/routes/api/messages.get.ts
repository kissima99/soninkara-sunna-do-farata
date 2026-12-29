import { defineHandler } from "nitro";
import { getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const query = getQuery(event);
  const user1 = query.user1 as string;
  const user2 = query.user2 as string;

  if (!user1 || !user2) {
    throw createError({ statusCode: 400, statusMessage: "user1 et user2 requis" });
  }

  const messages = await sql`
    SELECT id, sender_id, receiver_id, content, whatsapp_shared, created_at
    FROM messages
    WHERE (sender_id = ${user1} AND receiver_id = ${user2})
       OR (sender_id = ${user2} AND receiver_id = ${user1})
    ORDER BY created_at ASC
  `;

  return { messages };
});