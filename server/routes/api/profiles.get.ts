import { defineHandler } from "nitro";
import { getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const query = getQuery(event);
  const gender = query.gender as string | undefined;
  const minAge = query.minAge as string | undefined;
  const maxAge = query.maxAge as string | undefined;
  const country = query.country as string | undefined;
  const city = query.city as string | undefined;
  const originVillage = query.originVillage as string | undefined;
  const maritalStatus = query.maritalStatus as string | undefined;
  const excludeId = query.excludeId as string | undefined;

  let queryStr = `
    SELECT id, first_name, last_name, gender, age, country, city, origin_village, marital_status, education, profession, religious_practice, bio, profile_photo_url, photo_blurred, photo_visible_on_request, is_verified, whatsapp_shared
    FROM users
    WHERE 1=1
  `;
  const params: any[] = [];

  if (gender) {
    queryStr += ` AND gender = $${params.length + 1}`;
    params.push(gender);
  }
  if (minAge) {
    queryStr += ` AND age >= $${params.length + 1}`;
    params.push(parseInt(minAge));
  }
  if (maxAge) {
    queryStr += ` AND age <= $${params.length + 1}`;
    params.push(parseInt(maxAge));
  }
  if (country) {
    queryStr += ` AND country ILIKE $${params.length + 1}`;
    params.push(`%${country}%`);
  }
  if (city) {
    queryStr += ` AND city ILIKE $${params.length + 1}`;
    params.push(`%${city}%`);
  }
  if (originVillage) {
    queryStr += ` AND origin_village ILIKE $${params.length + 1}`;
    params.push(`%${originVillage}%`);
  }
  if (maritalStatus) {
    queryStr += ` AND marital_status = $${params.length + 1}`;
    params.push(maritalStatus);
  }
  if (excludeId) {
    queryStr += ` AND id != $${params.length + 1}`;
    params.push(excludeId);
  }

  queryStr += ` ORDER BY is_verified DESC, created_at DESC`;

  const profiles = await sql.unsafe(queryStr, ...params);

  return { profiles };
});