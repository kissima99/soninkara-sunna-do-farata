import { test, expect } from "@playwright/test";
import { TEST_PASSWORD, uniqueEmail } from "./fixtures/users";

test("mot de passe oublié : le lien envoyé pointe vers l'app puis ramène à la connexion", async ({
  page,
}) => {
  await page.goto("/auth/sign-in");
  const origin = new URL(page.url()).origin;
  const email = uniqueEmail("reset");

  // Compte créé via l'API d'authentification de l'app (email jetable .test).
  const signUp = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin, referer: `${origin}/` },
    data: { email, password: TEST_PASSWORD, name: "Reset Test" },
  });
  expect(signUp.ok()).toBeTruthy();

  // Depuis la connexion, le lien « Mot de passe oublié ? » mène au formulaire dédié.
  await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
  await expect(page).toHaveURL(/\/auth\/forgot-password$/);
  await expect(
    page.getByText("Recevez un lien sécurisé pour réinitialiser votre mot de passe."),
  ).toBeVisible();

  // Capture la requête pour vérifier que le lien email pointera vers notre app.
  let redirectTo: string | undefined;
  await page.route("**/api/auth/request-password-reset", async (route) => {
    const body = route.request().postDataJSON() as { redirectTo?: string };
    redirectTo = body.redirectTo;
    await route.continue();
  });

  await page.getByLabel("Adresse email").fill(email);
  await page
    .getByRole("button", { name: "Envoyer le lien de réinitialisation" })
    .click();

  await expect(
    page
      .getByText("Consultez votre boîte email pour le lien de réinitialisation.")
      .first(),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/sign-in$/);

  // Le lien de réinitialisation doit être une URL absolue vers cette app.
  expect(redirectTo).toBe(`${origin}/auth/reset-password`);
});

test("un lien de réinitialisation invalide redirige vers la connexion avec un message clair", async ({
  page,
}) => {
  await page.goto("/auth/reset-password?token=INVALID_TOKEN");

  // Retour sur la page de connexion, sans jeton résiduel dans l'URL.
  await expect(page).toHaveURL(/\/auth\/sign-in$/);
  await expect(
    page
      .getByText(
        "Lien de réinitialisation invalide ou expiré. Demandez un nouveau lien.",
      )
      .first(),
  ).toBeVisible();
  await expect(page.getByLabel("Adresse email")).toBeVisible();
});

test("réinitialisation échouée avec un jeton invalide : l'utilisateur peut revenir à la connexion", async ({
  page,
}) => {
  await page.goto("/auth/reset-password?token=jeton-invalide");

  await page.getByLabel("Nouveau mot de passe").fill("NouveauMotDePasse2026!");
  await page
    .getByRole("button", { name: "Enregistrer le nouveau mot de passe" })
    .click();

  await expect(
    page
      .getByText(
        "Lien de réinitialisation invalide ou expiré. Demandez un nouveau lien.",
      )
      .first(),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/reset-password/);

  // Le lien de secours permet de redemander un lien puis de se connecter.
  await expect(
    page.getByRole("link", { name: "Recevoir un nouveau lien" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Retour à la connexion" }).click();
  await expect(page).toHaveURL(/\/auth\/sign-in$/);
  await expect(page.getByLabel("Adresse email")).toBeVisible();
});
