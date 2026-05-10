import { test, expect } from "@playwright/test";

async function mockLogin(page: any, role: string, email: string) {
  await page.route("**/api/auth/login", async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        token: "fake-token",
        role,
        email,
      }),
    });
  });
}

test("Staff kan logge ind og bliver redirected til /staff", async ({ page }) => {
  await mockLogin(page, "Staff", "staff@vikar.dk");

  await page.goto("/");
  await page.getByPlaceholder("Email").fill("staff@vikar.dk");
  await page.getByPlaceholder("Adgangskode").fill("secret");
  await page.getByRole("button", { name: "Log ind" }).click();

  await page.waitForURL("**/staff");
  await expect(page).toHaveURL(/\/staff$/);
});

test("Substitute kan logge ind og bliver redirected til /substitute", async ({ page }) => {
  await mockLogin(page, "Substitute", "sub@vikar.dk");

  await page.goto("/");
  await page.getByPlaceholder("Email").fill("sub@vikar.dk");
  await page.getByPlaceholder("Adgangskode").fill("secret");
  await page.getByRole("button", { name: "Log ind" }).click();

  await page.waitForURL("**/substitute");
  await expect(page).toHaveURL(/\/substitute$/);
});
