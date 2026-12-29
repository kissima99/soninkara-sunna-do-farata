import { defineHandler } from "nitro";
import {
  mapProfile,
  requireProfile,
  type Profile,
} from "../../../utils/currentUser";
import { sql } from "../../../utils/db";

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);

  await sql`DELETE FROM profile_photos WHERE user_id = ${profile.id}`;

  const [updated] = await sql`
    UPDATE users
    SET profile_photo_url = NULL, updated_at = NOW()
    WHERE id = ${profile.id}
    RETURNING *
  `;

  return { profile: mapProfile(updated as Profile) };
});
