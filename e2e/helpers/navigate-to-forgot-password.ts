import { expect, type Page } from "@playwright/test";

export async function goToForgotPassword(page: Page) {
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot Password?" }).click();
  await expect(page).toHaveURL("/forgot-password");
}
