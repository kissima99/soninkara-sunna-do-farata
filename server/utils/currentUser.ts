import type { H3Event } from "nitro/h3";
import { createError, getRequestHeader, getRequestURL } from "nitro/h3";
import { getSessionFromCookie, type Session } from "./session";
import { sql } from "./db";

export type Profile = {
  id: string;
  auth_user_id: string | null;
  email: string;
  phone: string | null;
  first_name: string;
  last_name: string;
  gender: "Homme" | "Femme";
  age: number;
  country: string;
  city: string;
  origin_village: string | null;
  marital_status: string;
  education: string;
  profession: string;
  religious_practice: string;
  bio: string | null;
  profile_photo_url: string | null;
  photo_blurred: boolean;
  photo_visible_on_request: boolean;
  is_verified: boolean;
  whatsapp_number: string | null;
  whatsapp_shared: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
};

export async function getAuthSession(event: H3Event): Promise<Session> {
  const url = getRequestURL(event);
  const cookie = getRequestHeader(event, "cookie") ?? null;
  return getSessionFromCookie(cookie, url.protocol === "http:");
}

export async function requireSession(event: H3Event) {
  const session = await getAuthSession(event);
  if (!session?.user) {
    throw createError({ statusCode: 401, statusMessage: "Non authentifié" });
  }
  return session;
}

export async function requireProfile(event: H3Event) {
  const session = await requireSession(event);
  const [profile] = await sql`
    SELECT *
    FROM users
    WHERE auth_user_id = ${session.user.id}
  `;
  if (!profile || !profile.onboarding_completed) {
    throw createError({
      statusCode: 403,
      statusMessage: "Profil incomplet",
    });
  }
  return { session, profile: profile as Profile };
}

export function mapProfile(profile: Profile) {
  return {
    id: profile.id,
    email: profile.email,
    first_name: profile.first_name,
    last_name: profile.last_name,
    gender: profile.gender,
    age: profile.age,
    country: profile.country,
    city: profile.city,
    origin_village: profile.origin_village,
    marital_status: profile.marital_status,
    education: profile.education,
    profession: profile.profession,
    religious_practice: profile.religious_practice,
    bio: profile.bio,
    profile_photo_url: profile.profile_photo_url,
    photo_blurred: profile.photo_blurred,
    photo_visible_on_request: profile.photo_visible_on_request,
    is_verified: profile.is_verified,
    whatsapp_number: profile.whatsapp_number,
    onboarding_completed: profile.onboarding_completed,
    created_at: profile.created_at,
    updated_at: profile.updated_at,
  };
}
