import { test, expect } from "@playwright/test";

test("Supervisor kan logge ind og bliver redirected til /home", async ({ page }) => {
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

  await page.goto("/");
  await page.getByPlaceholder("Email").fill("sup@vikar.dk");
  await page.getByPlaceholder("Adgangskode").fill("secret");
  await page.getByRole("button", { name: "Log ind" }).click();

  await page.waitForURL("**/home");
  await expect(page).toHaveURL(/\/home$/);
});
