import { test, expect } from "@playwright/test";

test("Supervisor kan godkende fraværsanmodning", async ({ page }) => {
  // Mock login
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        token: "fake-token",
        role: "Supervisor",
        email: "supervisor@vikar.dk",
      }),
    });
  });

  // Vi styrer pending-listen via en variabel, så den bliver tom efter approve
  let pending = [
    {
      absenceId: 101,
      staffId: 55,
      staffName: "Test Staff",
      reason: "Sick",
      firstAbsenceDate: "2026-05-10",
      lastAbsenceDate: "2026-05-10",
      comment: "Test fravær",
      status: "Pending",
      createdAt: "2026-05-09T10:00:00Z",
    },
  ];

  // GET pending
  await page.route("**/api/absences/pending", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(pending),
    });
  });

  // Approve endpoint
  await page.route("**/api/absences/*/approve", async (route) => {
    // “Godkend” → fjern fra pending
    pending = [];
    await route.fulfill({ status: 200, contentType: "text/plain", body: "OK" });
  });

  // Reject endpoint (ikke brugt i denne test, men fint at have)
  await page.route("**/api/absences/*/reject", async (route) => {
    pending = [];
    await route.fulfill({ status: 200, contentType: "text/plain", body: "OK" });
  });

  // Login via UI
  await page.goto("/");
  await page.getByPlaceholder("Email", { exact: true }).fill("supervisor@vikar.dk");
  await page.getByPlaceholder("Adgangskode", { exact: true }).fill("Password123!");
  await page.getByRole("button", { name: "Log ind" }).click();

  await page.waitForURL("**/home");

  // Gå til approvals
  await page.goto("/absence-approvals");
  await expect(page).toHaveURL(/\/absence-approvals$/);

  // Pending request vises
  await expect(page.getByText("Test Staff")).toBeVisible();
  await expect(page.getByText(/Sick/i)).toBeVisible();

  // Godkend
  await page.getByRole("button", { name: "Godkend" }).click();

  // Efter approve reloades listen og bliver tom
  await expect(page.getByText("Ingen fraværsanmodninger venter.")).toBeVisible();
});
