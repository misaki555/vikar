import { test, expect } from "@playwright/test";

test("Uden token bliver man redirected til / ved protected routes", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/home");
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/absence-approvals");
    await expect(page).toHaveURL(/\/$/);
});

test("Forkert rolle bliver redirected til /", async ({ page }) => {
    // Simuler at vi er logget ind som Staff
    await page.addInitScript(() => {
        localStorage.setItem("token", "fake-token");
        localStorage.setItem("role", "Staff");
        localStorage.setItem("email", "staff@vikar.dk");
    });

    // Staff må ikke ind på admin
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/$/);

    // Staff må ikke ind på supervisor approvals
    await page.goto("/absence-approvals");
    await expect(page).toHaveURL(/\/$/);

    // Staff må godt ind på staff
    await page.goto("/staff");
    await expect(page).toHaveURL(/\/staff$/);
});
