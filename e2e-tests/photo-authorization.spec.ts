import { test, expect, type Page } from "@playwright/test";
import {
  completeProfileSteps,
  createAccount,
  signUpThroughOnboarding,
  TEST_PASSWORD,
  uniqueEmail,
  type PhotoFixture,
  type ProfileSeed,
} from "./fixtures/users";

// Petit PNG valide (1x1).
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

const portrait: PhotoFixture = {
  name: "portrait.png",
  mimeType: "image/png",
  buffer: PNG_1X1,
};

const awa: ProfileSeed = {
  firstName: "Awa",
  lastName: "Sylla",
  gender: "Femme",
  age: "27",
  country: "Sénégal",
  city: "Dakar",
  originVillage: "Kayes",
  phone: "+221771234567",
  education: "Licence",
  profession: "Enseignante",
  bio: "Femme sérieuse et attachée aux valeurs de la communauté soninké.",
};

const moussa: ProfileSeed = {
  firstName: "Moussa",
  lastName: "Cissé",
  gender: "Homme",
  age: "32",
  country: "France",
  city: "Paris",
  originVillage: "Bakel",
  phone: "+33612345678",
  education: "Master",
  profession: "Développeur",
  bio: "Homme travailleur et respectueux.",
};

/**
 * Ouvre un second contexte de navigateur isolé (cookies indépendantes) pour
 * faire cohabiter deux membres connectés simultanément dans un même test.
 */
async function isolatedMember(page: Page) {
  const browser = page.context().browser();
  if (!browser) throw new Error("Navigateur indisponible");
  const context = await browser.newContext();
  const memberPage = await context.newPage();
  return { context, page: memberPage, request: context.request };
}

test("un membre ne peut pas télécharger la photo protégée d'un autre membre", async ({
  page,
}) => {
  const awaEmail = uniqueEmail("awa");

  // Awa s'inscrit, complète son profil et téléverse une photo.
  await page.goto("/onboarding");
  await createAccount(page, awaEmail, TEST_PASSWORD);
  await completeProfileSteps(page, awa);
  await page.getByRole("button", { name: "Découvrir les profils" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Découvrez les profils de la communauté soninké",
    }),
  ).toBeVisible({ timeout: 15000 });

  // Awa téléverse sa photo depuis Mon Profil.
  await page.goto("/profile");
  await page.getByTestId("photo-upload-input").setInputFiles(portrait);
  await expect(
    page.getByRole("img", { name: "Photo de Awa" }).first(),
  ).toBeVisible();
  await expect(
    page.getByText("Votre photo de profil a été mise à jour.").first(),
  ).toBeVisible();

  // Awa protège sa photo par pudeur et enregistre.
  await page.getByRole("switch").first().click();
  await page.getByRole("button", { name: /Enregistrer les modifications/ }).click();
  await expect(page.getByText("Votre profil a été mis à jour.")).toBeVisible();

  const meAwa = await (await page.request.get("/api/me")).json();
  const awaPhotoUrl: string | null = meAwa.profile.profile_photo_url;
  expect(awaPhotoUrl).toMatch(/^\/api\/photos\//);

  // Moussa s'inscrit dans un contexte isolé (cookies indépendantes d'Awa).
  const moussaCtx = await isolatedMember(page);
  try {
    await signUpThroughOnboarding(moussaCtx.page, moussa);
    const meMoussa = await moussaCtx.request.get("/api/me");
    expect(meMoussa.status()).toBe(200);

    // Moussa tente de télécharger la photo protégée d'Awa : refusé (403).
    const photoResponse = await moussaCtx.request.get(awaPhotoUrl!);
    expect(photoResponse.status()).toBe(403);
  } finally {
    await moussaCtx.context.close();
  }

  // Awa (toujours connectée dans ce contexte) peut télécharger sa propre photo (200).
  const ownPhotoResponse = await page.request.get(awaPhotoUrl!);
  expect(ownPhotoResponse.status()).toBe(200);
  expect(ownPhotoResponse.headers()["content-type"]).toContain("image/");
  expect((await ownPhotoResponse.body()).length).toBeGreaterThan(0);
});

test("un membre peut télécharger la photo publique d'un autre membre", async ({
  page,
}) => {
  // Awa s'inscrit avec une photo non protégée (par défaut).
  await signUpThroughOnboarding(page, awa, { photo: portrait });

  const meAwa = await (await page.request.get("/api/me")).json();
  const awaPhotoUrl: string | null = meAwa.profile.profile_photo_url;
  expect(awaPhotoUrl).toMatch(/^\/api\/photos\//);

  // Moussa s'inscrit dans un contexte isolé.
  const moussaCtx = await isolatedMember(page);
  try {
    await signUpThroughOnboarding(moussaCtx.page, moussa);
    const meMoussa = await moussaCtx.request.get("/api/me");
    expect(meMoussa.status()).toBe(200);

    // Moussa peut télécharger la photo publique d'Awa (200).
    const photoResponse = await moussaCtx.request.get(awaPhotoUrl!);
    expect(photoResponse.status()).toBe(200);
    expect(photoResponse.headers()["content-type"]).toContain("image/");
  } finally {
    await moussaCtx.context.close();
  }
});
