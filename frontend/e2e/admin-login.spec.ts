import { test, expect } from "@playwright/test";

test("Admin kan logge ind og bliver redirected til /admin", async ({ page }) => {
  // Mock login endpoint, så testen ikke afhænger af backend/DB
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

  // Gå til login-siden
  await page.goto("/");

  // Udfyld formularen (matcher jeres placeholders)
  await page.getByPlaceholder("Email").fill("admin@vikar.dk");
  await page.getByPlaceholder("Adgangskode").fill("Admin123!");

  // Klik log ind
  await page.getByRole("button", { name: "Log ind" }).click();

  // Tjek at vi ender på /admin
  await page.waitForURL("**/admin");
  await expect(page).toHaveURL(/\/admin$/);

  // (Valgfrit) tjek localStorage
  const role = await page.evaluate(() => localStorage.getItem("role"));
  expect(role).toBe("Admin");
});
