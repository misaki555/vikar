import { test, expect } from "@playwright/test";

test("Admin kan oprette bruger (viser 'Invitation sendt')", async ({ page }) => {
  // Mock login
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        token: "fake-token",
        role: "Admin",
        email: "admin@vikar.dk",
      }),
    });
  });

  // AdminHomePage loader altid users + houses ved mount
  await page.route("**/api/users", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  await page.route("**/api/houses", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  // Mock create user endpoint
  await page.route("**/api/auth/register", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });

  // Login via UI (FrontPage)
  await page.goto("/");
  await page.getByPlaceholder("Email", { exact: true }).fill("admin@vikar.dk");
  await page.getByPlaceholder("Adgangskode", { exact: true }).fill("Admin123!");
  await page.getByRole("button", { name: "Log ind" }).click();

  await page.waitForURL("**/admin");
  await expect(page).toHaveURL(/\/admin$/);

  // Åbn create user form
  await page.getByRole("button", { name: "Opret bruger" }).click();

  // Scope: find den rigtige form (den som indeholder Fornavn-input)
  const createUserForm = page.locator("form").filter({
    has: page.getByPlaceholder("Fornavn", { exact: true }),
  }).first();

  // Udfyld formfelter (nu rammer vi ikke søgefeltet)
  await createUserForm.getByPlaceholder("Fornavn", { exact: true }).fill("Test");
  await createUserForm.getByPlaceholder("Efternavn", { exact: true }).fill("Bruger");
  await createUserForm.getByPlaceholder("Email", { exact: true }).fill("ny@vikar.dk");

  // Rolle-select ligger i formen (første select i formen)
  await createUserForm.locator("select").first().selectOption("2"); // Staff

  // Kontrakttimer input (number) ligger i samme form
  await createUserForm.locator('input[type="number"]').fill("30");

  // Gem
  await createUserForm.getByRole("button", { name: "Gem" }).click();

  // Assert success
  await expect(page.getByText(/Invitation sendt til ny@vikar\.dk/i)).toBeVisible();
});
