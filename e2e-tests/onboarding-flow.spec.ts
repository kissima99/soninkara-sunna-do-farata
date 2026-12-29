import { test, expect } from "@playwright/test";
import {
  completeProfileSteps,
  createAccount,
  TEST_PASSWORD,
  uniqueEmail,
  type ProfileSeed,
} from "./fixtures/users";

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

test("un nouveau membre suit l'onboarding obligatoire, voit Ha Bismillah puis le fil des profils", async ({
  page,
}) => {
  // Un visiteur ne peut pas accéder au fil des profils sans profil complété.
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);

  // Étape 1 : création du compte (email + mot de passe uniquement).
  await createAccount(page, uniqueEmail("awa"), TEST_PASSWORD);

  // Étapes suivantes : identité → résidence → contact → parcours → présentation → photo.
  await completeProfileSteps(page, awa);

  // Écran de bienvenue personnalisé.
  await expect(
    page.getByText(/Bienvenue dans la famille SONINKARA SUNNA DO FARATA/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Découvrir les profils" }).click();

  // Tableau de bord avec filtres avancés.
  await expect(
    page.getByRole("heading", {
      name: "Découvrez les profils de la communauté soninké",
    }),
  ).toBeVisible();
  await expect(
    page.getByPlaceholder("Rechercher par prénom ou nom..."),
  ).toBeVisible();

  // La session et l'onboarding sont persistés : un rechargement ne renvoie
  // plus vers l'onboarding.
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Découvrez les profils de la communauté soninké",
    }),
  ).toBeVisible();
  await expect(page).not.toHaveURL(/\/onboarding$/);
});
