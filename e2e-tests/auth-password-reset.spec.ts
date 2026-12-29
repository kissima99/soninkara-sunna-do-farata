import { test, expect } from "@playwright/test";

test("un membre oublie son mot de passe, réinitialise puis revient à la connexion", async ({
  page,
}) => {
  // 1. The sign-in page offers the "Mot de passe oublié ?" link.
  await page.goto("/auth/sign-in");
  await expect(
    page.getByRole("button", { name: "Se connecter" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
  await expect(page).toHaveURL(/\/auth\/forgot-password$/);
  await expect(
    page.getByRole("button", { name: "Envoyer le lien de réinitialisation" }),
  ).toBeVisible();

  // 2. Submitting the reset request sends the member back to sign-in.
  await page.getByLabel("Adresse email").fill("awa.oubli@soninkara.test");
  await page
    .getByRole("button", { name: "Envoyer le lien de réinitialisation" })
    .click();
  await expect(page).toHaveURL(/\/auth\/sign-in$/);
  await expect(
    page.getByRole("button", { name: "Se connecter" }),
  ).toBeVisible();

  // 3. The reset page (opened from the email link) shows the new-password form
  //    and a way to request a fresh link if the token has expired.
  await page.goto("/auth/reset-password?token=jeton-de-test");
  await expect(
    page.getByRole("button", { name: "Enregistrer le nouveau mot de passe" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Demander un nouveau lien" }),
  ).toBeVisible();

  // 4. Landing on the reset page without a token goes back to sign-in.
  await page.goto("/auth/reset-password");
  await expect(page).toHaveURL(/\/auth\/sign-in$/);

  // 5. Once the password has been reset, the member lands on the sign-in page
  //    with a confirmation banner and a clean URL to retry with email + password.
  await page.goto("/auth/sign-in?token=jeton-reinitialisation");
  await expect(page.getByTestId("reset-success-banner")).toBeVisible();
  await expect(page.getByTestId("reset-success-banner")).toContainText(
    "Mot de passe réinitialisé avec succès",
  );
  await expect(page).toHaveURL(/\/auth\/sign-in$/);
  await expect(page.getByLabel("Adresse email")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Se connecter" }),
  ).toBeVisible();
});
