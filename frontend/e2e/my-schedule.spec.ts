import { test, expect } from "@playwright/test";

async function mockLogin(page: any, role: string, email: string) {
  await page.route("**/api/auth/login", async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ token: "fake-token", role, email }),
    });
  });
}

async function commonMocks(page: any, displayName: string) {
  await page.route("**/api/users/me", async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ displayName }),
    });
  });

  await page.route("**/api/absences/my-requests", async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  await page.route("**/api/schedule/my-schedule**", async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ shifts: [] }),
    });
  });
}

async function goLogin(page: any, email: string) {
  await page.goto("/");
  await page.getByPlaceholder("Email", { exact: true }).fill(email);
  await page.getByPlaceholder("Adgangskode", { exact: true }).fill("Password123!");
  await page.getByRole("button", { name: "Log ind" }).click();
}

test("Staff kan se eget skema (Velkommen/Din vagtplan/Min vagtplan)", async ({ page }) => {
  await mockLogin(page, "Staff", "staff@vikar.dk");
  await commonMocks(page, "Staff Test");

  await goLogin(page, "staff@vikar.dk");
  await page.waitForURL("**/staff");
  await expect(page).toHaveURL(/\/staff$/);

  await expect(page.getByText(/Velkommen/i)).toBeVisible();
  await expect(page.getByText(/Din vagtplan/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Min vagtplan/i })).toBeVisible();

  // "Ingen vagt" vises 5 gange (en pr. ugedag) → undgå strict mode
  const empty = page.getByText("Ingen vagt");
  await expect(empty).toHaveCount(5);
  await expect(empty.first()).toBeVisible();
});

test("Substitute kan se eget skema (Velkommen/Din vagtplan/My Schedule)", async ({ page }) => {
  await mockLogin(page, "Substitute", "sub@vikar.dk");
  await commonMocks(page, "Sub Test");

  await goLogin(page, "sub@vikar.dk");
  await page.waitForURL("**/substitute");
  await expect(page).toHaveURL(/\/substitute$/);

  await expect(page.getByText(/Velkommen/i)).toBeVisible();
  await expect(page.getByText(/Din vagtplan/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /My Schedule/i })).toBeVisible();

  const empty = page.getByText("Ingen vagt");
  await expect(empty).toHaveCount(5);
  await expect(empty.first()).toBeVisible();
});
