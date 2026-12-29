import { expect, test, type Page } from "@playwright/test";

/** Ouvre la collection en mode « Pages » (par défaut, le classeur est fermé). */
async function openCollection(page: Page) {
  await page.goto("/collection");
  await page.getByRole("button", { name: "Pages", exact: true }).click();
}

/**
 * Parcours central de l'app : un visiteur sans compte ajoute une carte, un
 * invité est créé sans qu'il ait rien à faire, et la carte est enregistrée
 * pour lui seul.
 */
test("un visiteur ajoute une carte et la retrouve dans sa collection", async ({ page, browser }) => {
  await page.goto("/");

  const add = page.getByRole("button", { name: /^Ajouter .+\(/ }).first();
  const label = await add.getAttribute("aria-label");
  const name = label!.replace(/^Ajouter (.+) \([^(]*\)$/, "$1");

  // Le PUT refusé (401) crée l'invité, puis est rejoué : on attend le bon.
  const saved = page.waitForResponse(
    (r) => r.url().endsWith("/api/cards") && r.request().method() === "PUT" && r.ok(),
  );
  // Le bouton n'apparaît qu'au survol ou au focus : on passe par le clavier.
  await add.focus();
  await page.keyboard.press("Enter");
  await saved;

  await openCollection(page);
  await expect(page.getByRole("button", { name: `${name} — détails` })).toHaveCount(1);
  await expect(page.getByText(/^1 cartes · 1 exemplaires/)).toBeVisible();

  const stranger = await (await browser.newContext()).newPage();
  await stranger.goto("/collection");
  await expect(stranger.getByText(/^0 cartes · 0 exemplaires/)).toBeVisible();
});
