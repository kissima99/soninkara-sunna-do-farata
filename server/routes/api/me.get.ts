import { defineHandler } from "nitro";
import { getAuthSession, mapProfile, type Profile } from "../../utils/currentUser";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const session = await getAuthSession(event);
  if (!session?.user) {
    return { user: null, profile: null };
  }

  const [profile] = await sql`
    SELECT *
    FROM users
    WHERE auth_user_id = ${session.user.id}
  `;

  return {
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
    },
    profile: profile ? mapProfile(profile as Profile) : null,
  };
});
