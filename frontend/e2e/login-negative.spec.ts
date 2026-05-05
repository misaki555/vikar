import { test, expect } from "@playwright/test";

test("Forkert login viser fejlbesked og bliver på login-siden", async ({ page }) => {
  // Mock login endpoint: returnér 401 så response.ok = false
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({}),
    });
  });

  // Lyt efter browser-alert og verificér teksten
  let dialogMessage = "";
  page.on("dialog", async (dialog) => {
    dialogMessage = dialog.message();
    await dialog.accept();
  });

  await page.goto("/");

  await page.getByPlaceholder("Email").fill("wrong@example.com");
  await page.getByPlaceholder("Adgangskode").fill("wrong");
  await page.getByRole("button", { name: "Log ind" }).click();

  // Assert: alert-tekst og ingen redirect
  await expect.poll(() => dialogMessage).toBe("Forkert email eller adgangskode");
  await expect(page).toHaveURL(/\/$/);
});
