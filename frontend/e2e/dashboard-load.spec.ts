import { test, expect } from "@playwright/test";

test("Dashboard loader og kan skifte til 'Vikarer' tab", async ({ page }) => {
  // --- 1) Mock login endpoint (FrontPage bruger /api/auth/login)
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        token: "fake-token",
        role: "Supervisor",
        email: "sup@vikar.dk",
      }),
    });
  });

  // --- 2) Mock HomePage fetches
  await page.route("**/api/users/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ displayName: "Test" }),
    });
  });

  await page.route("**/api/users/stats", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ houses: 1, staff: 2, subs: 3 }),
    });
  });

  await page.route("**/api/absences/pending", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  // --- 3) Mock ScheduleGrid calls (kører automatisk fordi default tab = "schedule")
  await page.route("**/api/shifts/generate-week", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({}),
    });
  });

  await page.route("**/api/schedule**", async (route) => {
    // Minimal gyldig struktur: weekStart + houses-array (tomt er OK)
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        weekStart: "2026-04-27",
        houses: [],
      }),
    });
  });

  // --- 4) Log ind via UI (så redirect/flow testes)
  await page.goto("/");

  await page.getByPlaceholder("Email").fill("sup@vikar.dk");
  await page.getByPlaceholder("Adgangskode").fill("secret");
  await page.getByRole("button", { name: "Log ind" }).click();

  // --- 5) Assert redirect til /home
  await page.waitForURL("**/home");
  await expect(page).toHaveURL(/\/home$/);

  // --- 6) Assert dansk dashboard-overskrift
  await expect(
    page.getByRole("heading", { name: /Børnehave skema planlægger/i })
  ).toBeVisible({ timeout: 15000 });

  // --- 7) Klik fanen "Vikarer"
  const vikarTab = page.locator("div").filter({ hasText: /^Vikarer$/ }).first();
  await vikarTab.click();

  // --- 8) Bekræft at tabben er aktiv (styling i HomePage: backgroundColor white + bold)
  await expect(vikarTab).toHaveCSS("background-color", "rgb(255, 255, 255)");
  // font-weight kan være "700" eller "bold" afhængig af browser; så vi tjekker at den ikke er normal
  await expect(vikarTab).toHaveCSS("font-weight", /700|bold/);
});
