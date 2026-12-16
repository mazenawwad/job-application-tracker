import { expect, test } from "@playwright/test";
import { nanoid } from "nanoid";
import { login } from "./helpers/login";
import prisma from "@/lib/prisma";
import { deleteCapturedEmail } from "@/lib/email/fake-email-transport";

test("redirects unauthenticated users to login", async ({ page }) => {
  await page.goto("/applications");
  await expect(page).toHaveURL("/login");
});

test("logs in successfully and redirects to applications", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("test@test.com");
  await page.getByLabel("Password").fill("testpass");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL("/applications");
});

test("rejects invalid credentials and remains on login", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("wrongemail@example.com");
  await page.getByLabel("Password").fill("randomPassword");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Invalid email or password")).toBeVisible();
});

test("navigates from login to signup", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "here" }).click();
  await expect(page).toHaveURL("/signup");
});

test("navigates from signup to login", async ({ page }) => {
  await page.goto("/signup");
  await page.getByRole("link", { name: "Log In" }).click();
  await expect(page).toHaveURL("/login");
});

test("signs up successfully and redirects to check email", async ({ page }) => {
  await page.goto("/signup");
  const id = nanoid(10);
  const email = `validemail${id}@example.com`.toLowerCase();
  try {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("Password1");
    await page.getByLabel("Confirm Password").fill("Password1");
    await page.getByRole("button", { name: "Sign Up" }).click();
    await expect(page).toHaveURL(
      `/check-email?email=${encodeURIComponent(email)}`,
    );
    await expect(
      page.getByRole("heading", { name: "Check your email" }),
    ).toBeVisible();
  } finally {
    try {
      await prisma.user.deleteMany({
        where: {
          email,
        },
      });
    } finally {
      await deleteCapturedEmail(email);
    }
  }
});

test("rejects mismatched passwords and remains on signup", async ({ page }) => {
  await page.goto("/signup");
  const id = nanoid(10);
  await page.getByLabel("Email").fill(`valid${id}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByLabel("Confirm Password").fill("Password2");
  await page.getByRole("button", { name: "Sign Up" }).click();
  await expect(page.getByText("Passwords do not match.")).toBeVisible();
  await expect(page).toHaveURL("/signup");
});

test("prevents duplicate emails", async ({ page }) => {
  await page.goto("/signup");
  const id = nanoid(10);
  const email = `valid${id}@example.com`.toLowerCase();
  try {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("Password1");
    await page.getByLabel("Confirm Password").fill("Password1");
    await page.getByRole("button", { name: "Sign Up" }).click();
    await expect(page).toHaveURL(
      `/check-email?email=${encodeURIComponent(email)}`,
    );
    await page.goto("/signup");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("Password1");
    await page.getByLabel("Confirm Password").fill("Password1");
    await page.getByRole("button", { name: "Sign Up" }).click();
    await expect(page.getByText("This email is already taken.")).toBeVisible();
    await expect(page).toHaveURL("/signup");
  } finally {
    try {
      await prisma.user.deleteMany({
        where: {
          email,
        },
      });
    } finally {
      await deleteCapturedEmail(email);
    }
  }
});

test("redirects authenticated users away from auth and root pages", async ({
  page,
}) => {
  await login(page);

  await page.goto("/signup");
  await expect(page).toHaveURL("/applications");

  await page.goto("/login");
  await expect(page).toHaveURL("/applications");

  await page.goto("/");
  await expect(page).toHaveURL("/applications");
});

test("takes unauthenticated users to login page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});
