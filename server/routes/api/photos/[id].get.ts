import { defineHandler } from "nitro";
import { createError, getRouterParam } from "nitro/h3";
import { sql } from "../../../utils/db";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default defineHandler(async (event) => {
  const id = getRouterParam(event, "id") ?? "";
  if (!UUID_RE.test(id)) {
    throw createError({ statusCode: 404, statusMessage: "Photo introuvable" });
  }

  const [row] = await sql`
    SELECT mime_type, encode(data, 'base64') AS data_base64
    FROM profile_photos
    WHERE user_id = ${id}
  `;

  if (!row) {
    throw createError({ statusCode: 404, statusMessage: "Photo introuvable" });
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
