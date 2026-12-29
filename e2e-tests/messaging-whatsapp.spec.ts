import { test, expect } from "@playwright/test";
import {
  signInThroughUi,
  signOutThroughUi,
  signUpThroughOnboarding,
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
  bio: "Homme travailleur et respectueux, attaché à la Sunna et au Farata. Je cherche une femme sérieuse avec qui fonder un foyer béni.",
};

test("deux membres échangent par messagerie puis partagent leur WhatsApp d'un accord mutuel", async ({
  page,
}) => {
  test.setTimeout(180_000);

  // 1. Awa crée son profil puis se déconnecte.
  const awaCreds = await signUpThroughOnboarding(page, awa);
  await signOutThroughUi(page);

  // 2. Moussa crée son profil ; son fil affiche les profils féminins (dont Awa).
  const moussaCreds = await signUpThroughOnboarding(page, moussa);
  const card = page.getByTestId("profile-card").first();
  await expect(card).toBeVisible();
  await card.click();

  // 3. Moussa ouvre la fiche détaillée et démarre une discussion sécurisée.
  await page
    .getByRole("button", { name: "Envoyer un message sécurisé" })
    .click();
  await expect(page).toHaveURL(/\/messages\?with=/);

  // 4. Premier message dans la messagerie interne.
  const message = "Salam aleykoum, ravi de faire votre connaissance.";
  await page.getByLabel("Écrire un message").fill(message);
  await page.getByRole("button", { name: "Envoyer le message" }).click();
  await expect(page.getByText(message).first()).toBeVisible();

  // 5. Moussa partage son WhatsApp : en attente d'un accord mutuel.
  await page.getByTestId("share-whatsapp-btn").click();
  await expect(page.getByText(/En attente de Awa/)).toBeVisible();

  // 6. Awa se reconnecte, lit le message et accepte en partageant le sien.
  await signOutThroughUi(page);
  await signInThroughUi(page, awaCreds.email, awaCreds.password);
  await expect(
    page.getByRole("heading", {
      name: "Découvrez les profils de la communauté soninké",
    }),
  ).toBeVisible();
  await page.goto("/messages");
  await page.getByRole("button", { name: /Moussa/ }).first().click();
  await expect(page.getByText(message).first()).toBeVisible();
  await page.getByTestId("share-whatsapp-btn").click();
  const continueAwa = page.getByTestId("whatsapp-continue-btn");
  await expect(continueAwa).toBeVisible();
  await expect(continueAwa).toHaveAttribute("href", /wa\.me\/33612345678/);

  // 7. Moussa retrouve lui aussi le bouton WhatsApp vers le numéro d'Awa.
  await signOutThroughUi(page);
  await signInThroughUi(page, moussaCreds.email, moussaCreds.password);
  await expect(
    page.getByRole("heading", {
      name: "Découvrez les profils de la communauté soninké",
    }),
  ).toBeVisible();
  await page.goto("/messages");
  await page.getByRole("button", { name: /Awa/ }).first().click();
  const continueMoussa = page.getByTestId("whatsapp-continue-btn");
  await expect(continueMoussa).toBeVisible();
  await expect(continueMoussa).toHaveAttribute("href", /wa\.me\/221771234567/);
});
