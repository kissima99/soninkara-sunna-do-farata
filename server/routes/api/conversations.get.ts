import { defineHandler } from "nitro";
import { requireProfile } from "../../utils/currentUser";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);

  const conversations = await sql`
    SELECT
      u.id AS partner_id,
      u.first_name,
      u.last_name,
      u.profile_photo_url,
      u.photo_blurred,
      lm.content AS last_message,
      lm.created_at AS last_message_at,
      lm.sender_id AS last_sender_id
    FROM (
      SELECT
        CASE WHEN sender_id = ${profile.id} THEN receiver_id ELSE sender_id END AS partner_id,
        MAX(created_at) AS max_created_at
      FROM messages
      WHERE sender_id = ${profile.id} OR receiver_id = ${profile.id}
      GROUP BY 1
    ) c
    JOIN users u ON u.id = c.partner_id
    JOIN messages lm ON lm.created_at = c.max_created_at
      AND (
        (lm.sender_id = ${profile.id} AND lm.receiver_id = c.partner_id)
        OR (lm.sender_id = c.partner_id AND lm.receiver_id = ${profile.id})
      )
    ORDER BY c.max_created_at DESC
  `;

  return { conversations };
});
