import { test, expect } from "@playwright/test";

test("Admin kan oprette hus (viser 'House created!')", async ({ page }) => {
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

  // AdminHomePage loader users + houses ved mount
  await page.route("**/api/users", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

 
  // og POST /api/houses skal returnere success.
  await page.route("**/api/houses", async (route) => {
    const method = route.request().method();

    if (method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
    }

    if (method === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ houseId: 1 }),
      });
    }

    return route.fallback();
  });

  // Login via UI
  await page.goto("/");
  await page.getByPlaceholder("Email", { exact: true }).fill("admin@vikar.dk");
  await page.getByPlaceholder("Adgangskode", { exact: true }).fill("Admin123!");
  await page.getByRole("button", { name: "Log ind" }).click();

  await page.waitForURL("**/admin");
  await expect(page).toHaveURL(/\/admin$/);

  // Klik Huse-tabben i tab-baren (ikke stats-kortets "Huse")
  const tabBar = page.locator("div").filter({ hasText: /^Bruger$/ }).first().locator("..");
  await tabBar.locator("div").filter({ hasText: /^Huse$/ }).click();

  // Klik "Opret hus"
  await page.getByRole("button", { name: "Opret hus" }).click();

  //  Scope til house-formen (den som indeholder Husnavn input)
  const createHouseForm = page.locator("form").filter({
    has: page.getByPlaceholder("Husnavn", { exact: true }),
  }).first();

  await createHouseForm.getByPlaceholder("Husnavn", { exact: true }).fill("TestHus");
  await createHouseForm.getByPlaceholder("By område", { exact: true }).fill("Nørrebro");
  await createHouseForm.getByPlaceholder("Antal Børn", { exact: true }).fill("20");
  await createHouseForm.getByPlaceholder("Normering", { exact: true }).fill("5");

  // Gem
  await createHouseForm.getByRole("button", { name: "Gem" }).click();

  // Assert success
  await expect(page.getByText("House created!")).toBeVisible();
});
