import { test, expect } from "@playwright/test";

test("home page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SafeRoute Pakistan" })).toBeVisible();
});

test("islamabad page loads without crash", async ({ page }) => {
  await page.goto("/islamabad");
  await expect(page.getByRole("heading", { name: "SafeRoute Pakistan" })).toBeVisible();
  // Page should not show a fatal error
  await expect(page.getByText("Mapbox token missing", { exact: false })).not.toBeVisible();
});

test("city tabs navigate", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Multan" }).click();
  await expect(page).toHaveURL(/.*\/multan/);
});

test("methodology page loads with all 8 sections", async ({ page }) => {
  await page.goto("/methodology");
  await expect(page.getByRole("heading", { name: "Methodology" })).toBeVisible();
  await expect(page.getByText(/1\. Why synthetic/)).toBeVisible();
  await expect(page.getByText(/2\. District archetypes/)).toBeVisible();
  await expect(page.getByText(/3\. Distance-decay formulas/)).toBeVisible();
  await expect(page.getByText(/4\. Weights table/)).toBeVisible();
  await expect(page.getByText(/5\. Safety formula/)).toBeVisible();
  await expect(page.getByText(/6\. Incident generation/)).toBeVisible();
  await expect(page.getByText(/7\. Limitations/)).toBeVisible();
  await expect(page.getByText(/8\. Reproducibility/)).toBeVisible();
});
