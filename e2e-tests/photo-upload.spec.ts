import { test, expect } from "@playwright/test";
import {
  completeProfileSteps,
  createAccount,
  signUpThroughOnboarding,
  TEST_PASSWORD,
  uniqueEmail,
  type PhotoFixture,
  type ProfileSeed,
} from "./fixtures/users";

// Petit PNG valide (1x1) — converti en JPEG par l'app avant l'envoi.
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
  bio: "Femme sérieuse et attachée aux valeurs de la communauté soninké. Je recherche un homme respectueux, pieux et proche de sa famille.",
};

test("un nouveau membre téléverse sa propre photo pendant l'onboarding", async ({
  page,
}) => {
  const email = uniqueEmail("photo");

  await page.goto("/onboarding");
  await createAccount(page, email, TEST_PASSWORD);

  await completeProfileSteps(page, awa, {
    photo: portrait,
    onPhotoStep: async (p) => {
      // Plus de photos prédéfinies : uniquement le bouton de téléversement.
      await expect(
        p.getByRole("button", { name: "Téléverser ma photo" }),
      ).toBeVisible();
      await expect(p.getByText("Choisissez une photo de profil")).toHaveCount(0);
      await expect(p.getByPlaceholder(/collez le lien d'une photo/)).toHaveCount(
        0,
      );
    },
  });

  // La photo est enregistrée et servie par l'application.
  await page.getByRole("button", { name: "Découvrir les profils" }).click();
  const meResponse = await page.request.get("/api/me");
  const me = await meResponse.json();
  const photoUrl: string | null = me.profile.profile_photo_url;
  expect(photoUrl).toMatch(/^\/api\/photos\//);

  const photoResponse = await page.request.get(photoUrl!);
  expect(photoResponse.status()).toBe(200);
  expect(photoResponse.headers()["content-type"]).toContain("image/");
  expect((await photoResponse.body()).length).toBeGreaterThan(0);
});

test("depuis Mon Profil : changer sa photo puis la retirer", async ({
  page,
}) => {
  await signUpThroughOnboarding(page, awa);
  await page.goto("/profile");

  // Téléversement d'une photo depuis l'appareil.
  await expect(
    page.getByRole("button", { name: "Téléverser ma photo" }),
  ).toBeVisible();
  await page.getByTestId("photo-upload-input").setInputFiles(portrait);
  await expect(page.getByRole("img", { name: "Photo de Awa" }).first()).toBeVisible();
  await expect(
    page.getByText("Votre photo de profil a été mise à jour.").first(),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Changer la photo" }),
  ).toBeVisible();

  const meAfterUpload = await (await page.request.get("/api/me")).json();
  expect(meAfterUpload.profile.profile_photo_url).toMatch(/^\/api\/photos\//);

  // Retrait de la photo.
  await page.getByRole("button", { name: "Retirer la photo" }).click();
  await expect(
    page.getByText("Votre photo de profil a été retirée.").first(),
  ).toBeVisible();
  const meAfterRemove = await (await page.request.get("/api/me")).json();
  expect(meAfterRemove.profile.profile_photo_url).toBeNull();
  await expect(page.getByRole("img", { name: "Photo de Awa" })).toHaveCount(0);

  // Le retrait est persisté après rechargement.
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Téléverser ma photo" }),
  ).toBeVisible();
});
