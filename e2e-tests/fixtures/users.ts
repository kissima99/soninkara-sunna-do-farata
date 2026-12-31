import { Page, expect } from "@playwright/test";

export type ProfileSeed = {
  firstName: string;
  lastName: string;
  gender: "Femme" | "Homme";
  age: string;
  country: string;
  city: string;
  originVillage?: string;
  phone: string;
  education: string;
  profession: string;
  bio: string;
};

export const TEST_PASSWORD = "Soninkara2026!";

export function uniqueEmail(prefix: string): string {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  return `${prefix.toLowerCase()}.${suffix}@soninkara.test`;
}

/**
 * Drives the first onboarding step to create a fresh account through the app's UI.
 * Expects the page to be on the account step (visitor without a session).
 */
export async function createAccount(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.getByLabel("Adresse email").fill(email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(password);
  await page.getByLabel("Confirmer le mot de passe").fill(password);
  await page.getByRole("button", { name: "Créer mon compte" }).click();

  // La vérification d'email (code OTP) est proposée juste après l'inscription.
  // Les tests n'ont pas accès à la boîte email : on passe par « Vérifier plus tard ».
  const identityHeading = page.getByRole("heading", { name: "Votre identité" });
  const verifyLater = page.getByRole("link", {
    name: "Vérifier plus tard — continuer",
  });
  const firstOutcome = page.getByRole("heading", {
    name: "Vérifiez votre adresse email",
  });

  await expect(identityHeading.or(firstOutcome)).toBeVisible({
    timeout: 15000,
  });
  if (await firstOutcome.isVisible()) {
    await verifyLater.click();
  }

  // Une fois le compte créé, l'assistant continue avec l'étape identité.
  await expect(identityHeading).toBeVisible({ timeout: 15000 });
}

export type PhotoFixture = {
  name: string;
  mimeType: string;
  buffer: Buffer;
};

/**
 * Completes the remaining profile steps (identity → photo) and lands on the
 * personalized "Ha Bismillah" welcome screen.
 */
export async function completeProfileSteps(
  page: Page,
  seed: ProfileSeed,
  options: {
    photo?: PhotoFixture;
    onPhotoStep?: (page: Page) => Promise<void>;
  } = {},
): Promise<void> {
  // Identity
  await page.getByLabel("Prénom").fill(seed.firstName);
  await page.getByLabel("Nom", { exact: true }).fill(seed.lastName);
  await page.getByRole("button", { name: seed.gender, exact: true }).click();
  await page.getByLabel("Âge").fill(seed.age);
  await page.getByRole("button", { name: "Suivant" }).click();

  // Location
  await page.getByLabel("Pays de résidence").fill(seed.country);
  await page.getByLabel("Ville", { exact: true }).fill(seed.city);
  if (seed.originVillage) {
    await page
      .getByLabel(/Village \/ Région d'origine soninké/)
      .fill(seed.originVillage);
  }
  await page.getByRole("button", { name: "Suivant" }).click();

  // Contact
  await page.getByLabel("Numéro de téléphone / WhatsApp").fill(seed.phone);
  await page.getByRole("button", { name: "Suivant" }).click();

  // Background
  await page.getByTestId("education-select").click();
  await page.getByRole("option", { name: seed.education, exact: true }).click();
  await page.getByLabel("Profession").fill(seed.profession);
  await page.getByRole("button", { name: "Suivant" }).click();

  // Presentation
  await page
    .getByLabel("Qui suis-je et ce que je recherche ?")
    .fill(seed.bio);
  await page.getByRole("button", { name: "Suivant" }).click();

  // Photo & pudeur (optional) → finish
  if (options.onPhotoStep) {
    await options.onPhotoStep(page);
  }
  if (options.photo) {
    await page.getByTestId("photo-upload-input").setInputFiles(options.photo);
    await expect(
      page.getByRole("img", { name: `Photo de ${seed.firstName}` }).first(),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Terminer" }).click();

  await expect(
    page.getByRole("heading", { name: `Ha Bismillah, ${seed.firstName} !` }),
  ).toBeVisible({ timeout: 15000 });
}

/**
 * Full signup journey: lands on onboarding, creates the account, fills the
 * profile, validates the welcome screen and enters the profiles dashboard.
 */
export async function signUpThroughOnboarding(
  page: Page,
  seed: ProfileSeed,
  options: { photo?: PhotoFixture } = {},
): Promise<{ email: string; password: string }> {
  const email = uniqueEmail(seed.firstName);
  const password = TEST_PASSWORD;

  await page.goto("/onboarding");
  await createAccount(page, email, password);
  await completeProfileSteps(page, seed, options);

  await page.getByRole("button", { name: "Découvrir les profils" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Découvrez les profils de la communauté soninké",
    }),
  ).toBeVisible({ timeout: 15000 });

  return { email, password };
}

/** Signs in an existing member through the styled Neon Auth sign-in page. */
export async function signInThroughUi(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto("/auth/sign-in");
  await page.getByLabel("Adresse email").fill(email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

/** Logs the current member out through the navbar control. */
export async function signOutThroughUi(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Déconnexion" }).click();
  await expect(page).toHaveURL(/\/auth\/sign-in$/);
}
