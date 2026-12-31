import { defineHandler } from "nitro";
import { createError, getRouterParam } from "nitro/h3";
import { requireProfile } from "../../../utils/currentUser";
import { sql } from "../../../utils/db";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default defineHandler(async (event) => {
  const { profile: viewer } = await requireProfile(event);
  const id = getRouterParam(event, "id") ?? "";
  if (!UUID_RE.test(id)) {
    throw createError({ statusCode: 404, statusMessage: "Photo introuvable" });
  }

  const [row] = await sql`
    SELECT
      p.mime_type,
      encode(p.data, 'base64') AS data_base64,
      u.photo_blurred,
      u.photo_visible_on_request
    FROM profile_photos p
    JOIN users u ON u.id = p.user_id
    WHERE p.user_id = ${id}
  `;

  if (!row) {
    throw createError({ statusCode: 404, statusMessage: "Photo introuvable" });
  }

  const isOwner = viewer.id === id;
  const isProtected = Boolean(
    row.photo_blurred || row.photo_visible_on_request,
  );

  // Les photos non protégées sont publiques pour tout membre authentifié.
  // Les photos protégées (floutées / visibles sur demande) ne sont
  // accessibles qu'à leur propriétaire ou à un partenaire de partage
  // WhatsApp mutuel, conformément au modèle de pudeur de l'app.
  if (isProtected && !isOwner) {
    const [share] = await sql`
      SELECT
        EXISTS(
          SELECT 1 FROM whatsapp_shares
          WHERE sharer_id = ${viewer.id} AND recipient_id = ${id}
        ) AS me_shared,
        EXISTS(
          SELECT 1 FROM whatsapp_shares
          WHERE sharer_id = ${id} AND recipient_id = ${viewer.id}
        ) AS partner_shared
    `;
    const mutual = Boolean(share?.me_shared && share?.partner_shared);
    if (!mutual) {
      throw createError({
        statusCode: 403,
        statusMessage: "Photo protégée par pudeur",
      });
    }
  }

  const bytes = Buffer.from(row.data_base64 as string, "base64");

  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": row.mime_type as string,
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
});
