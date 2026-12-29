import { defineHandler } from "nitro";
import { getQuery } from "nitro/h3";
import { requireProfile } from "../../utils/currentUser";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);
  const query = getQuery(event);

  const gender = typeof query.gender === "string" ? query.gender : "";
  const minAge = typeof query.minAge === "string" ? Number(query.minAge) : NaN;
  const maxAge = typeof query.maxAge === "string" ? Number(query.maxAge) : NaN;
  const country = typeof query.country === "string" ? query.country.trim() : "";
  const city = typeof query.city === "string" ? query.city.trim() : "";
  const originVillage =
    typeof query.originVillage === "string" ? query.originVillage.trim() : "";
  const maritalStatus =
    typeof query.maritalStatus === "string" ? query.maritalStatus.trim() : "";
  const q = typeof query.q === "string" ? query.q.trim() : "";

  const conditions: string[] = ["onboarding_completed = true"];
  const params: unknown[] = [];

  params.push(profile.id);
  conditions.push(`id <> $${params.length}`);

  if (gender === "Homme" || gender === "Femme") {
    params.push(gender);
    conditions.push(`gender = $${params.length}`);
  }
  if (Number.isFinite(minAge)) {
    params.push(minAge);
    conditions.push(`age >= $${params.length}`);
  }
  if (Number.isFinite(maxAge)) {
    params.push(maxAge);
    conditions.push(`age <= $${params.length}`);
  }
  if (country) {
    params.push(country);
    conditions.push(`country ILIKE $${params.length}`);
  }
  if (city) {
    params.push(`%${city}%`);
    conditions.push(`city ILIKE $${params.length}`);
  }
  if (originVillage) {
    params.push(`%${originVillage}%`);
    conditions.push(`origin_village ILIKE $${params.length}`);
  }
  if (maritalStatus) {
    params.push(maritalStatus);
    conditions.push(`marital_status = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    conditions.push(
      `(first_name ILIKE $${params.length} OR last_name ILIKE $${params.length})`,
    );
  }

  const queryText = `
    SELECT
      id, first_name, last_name, gender, age, country, city, origin_village,
      marital_status, education, profession, religious_practice, bio,
      profile_photo_url, photo_blurred, photo_visible_on_request, is_verified,
      created_at
    FROM users
    WHERE ${conditions.join(" AND ")}
    ORDER BY is_verified DESC, created_at DESC
    LIMIT 60
  `;

  const profiles = await sql.query(queryText, params);

  return { profiles };
});
