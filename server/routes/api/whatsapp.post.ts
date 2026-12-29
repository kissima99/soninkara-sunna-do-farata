import { defineHandler } from "nitro";
import { createError, readBody } from "nitro/h3";
import { requireProfile } from "../../utils/currentUser";
import { sql } from "../../utils/db";
import { publish } from "../../utils/events";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);
  const body = await readBody<{ partnerId?: string }>(event);
  const partnerId = body?.partnerId ?? "";

  if (!UUID_RE.test(partnerId) || partnerId === profile.id) {
    throw createError({ statusCode: 400, statusMessage: "Partenaire invalide" });
  }

  const [partner] = await sql`
    SELECT id, first_name, whatsapp_number
    FROM users
    WHERE id = ${partnerId}
  `;
  if (!partner) {
    throw createError({ statusCode: 404, statusMessage: "Membre introuvable" });
  }

  if (!profile.whatsapp_number) {
    throw createError({
      statusCode: 400,
      statusMessage:
        "Ajoutez d'abord votre numéro WhatsApp dans votre profil pour pouvoir le partager",
    });
  }

  await sql`
    INSERT INTO whatsapp_shares (sharer_id, recipient_id)
    VALUES (${profile.id}, ${partnerId})
    ON CONFLICT (sharer_id, recipient_id) DO NOTHING
  `;

  const shares = await sql`
    SELECT sharer_id, recipient_id
    FROM whatsapp_shares
    WHERE (sharer_id = ${profile.id} AND recipient_id = ${partnerId})
       OR (sharer_id = ${partnerId} AND recipient_id = ${profile.id})
  `;

  const meShared = shares.some(
    (row) => row.sharer_id === profile.id && row.recipient_id === partnerId,
  );
  const partnerShared = shares.some(
    (row) => row.sharer_id === partnerId && row.recipient_id === profile.id,
  );
  const mutual = meShared && partnerShared;

  publish(partnerId, "whatsapp", { fromId: profile.id });

  return {
    meShared,
    partnerShared,
    mutual,
    myWhatsapp: profile.whatsapp_number,
    partnerFirstName: partner.first_name,
    partnerWhatsapp:
      mutual && partner.whatsapp_number ? partner.whatsapp_number : null,
  };
});
