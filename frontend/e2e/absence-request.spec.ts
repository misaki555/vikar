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

async function goLogin(page: any, email: string) {
  await page.goto("/");
  await page.getByPlaceholder("Email", { exact: true }).fill(email);
  await page.getByPlaceholder("Adgangskode", { exact: true }).fill("Password123!");
  await page.getByRole("button", { name: "Log ind" }).click();
}

test("Staff kan sende fraværsanmodning (viser succesbesked)", async ({ page }) => {
  await mockLogin(page, "Staff", "staff@vikar.dk");

  await page.route("**/api/absences/request", async (route: any) => {
    await route.fulfill({ status: 200, contentType: "text/plain", body: "OK" });
  });

  await goLogin(page, "staff@vikar.dk");
  await page.waitForURL("**/staff");

  await page.goto("/absence-request");
  await expect(page).toHaveURL(/\/absence-request$/);

  // Siden er loaded
  await expect(page.getByRole("heading", { name: "Meld fravær" })).toBeVisible();

  // Scope til form
  const form = page.locator("form").first();

  // Der er 2 date inputs: Fra dato (0) og Til dato (1)
  const dateInputs = form.locator('input[type="date"]');
  await expect(dateInputs).toHaveCount(2);

  await dateInputs.nth(0).fill("2026-05-10");
  await dateInputs.nth(1).fill("2026-05-10");

  await form.locator("textarea").fill("Test fravær");

  await form.getByRole("button", { name: "Send anmodning" }).click();

  await expect(page.getByText("Din fraværsanmodning er sendt til supervisor.")).toBeVisible();
});

test("Substitute kan sende fraværsanmodning (viser succesbesked)", async ({ page }) => {
  await mockLogin(page, "Substitute", "sub@vikar.dk");

  await page.route("**/api/absences/request", async (route: any) => {
    await route.fulfill({ status: 200, contentType: "text/plain", body: "OK" });
  });

  await goLogin(page, "sub@vikar.dk");
  await page.waitForURL("**/substitute");

  await page.goto("/absence-request");
  await expect(page).toHaveURL(/\/absence-request$/);

  await expect(page.getByRole("heading", { name: "Meld fravær" })).toBeVisible();

  const form = page.locator("form").first();
  const dateInputs = form.locator('input[type="date"]');
  await expect(dateInputs).toHaveCount(2);

  await dateInputs.nth(0).fill("2026-05-11");
  await dateInputs.nth(1).fill("2026-05-11");

  await form.locator("textarea").fill("Test fravær (vikar)");

  await form.getByRole("button", { name: "Send anmodning" }).click();

  await expect(page.getByText("Din fraværsanmodning er sendt til supervisor.")).toBeVisible();
});
