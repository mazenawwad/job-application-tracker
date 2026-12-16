import {
  deleteCapturedEmail,
  readCapturedEmail,
} from "@/lib/email/fake-email-transport";
import prisma from "@/lib/prisma";
import test, { expect } from "@playwright/test";
import { nanoid } from "nanoid";
import crypto from "node:crypto";
import { createTestUser } from "./helpers/create-test-user";
import { goToForgotPassword } from "./helpers/navigate-to-forgot-password";
import { getPasswordResetUrl } from "./helpers/get-password-reset-url";

test("navigates from login to forgot password page", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot Password?" }).click();
  await expect(page).toHaveURL("/forgot-password");
});

const invalidEmails = [
  "user",
  "user.example.com",
  "@example.com",
  "user@",
  "user@example@com",
  "user@@example.com",
];

for (const email of invalidEmails) {
  test(`rejects invalid email format: ${email}`, async ({ page }) => {
    await goToForgotPassword(page);

    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Send Reset Link" }).click();

    await expect(
      page.getByText("Please enter a valid email address."),
    ).toBeVisible();
  });
}

test("returns generic success message for non-existing emails", async ({
  page,
}) => {
  await goToForgotPassword(page);
  const id = nanoid(10);
  await page.getByLabel("Email").fill(`valid-${id}@example.com`);
  await page.getByRole("button", { name: "Send Reset Link" }).click();
  await expect(
    page.getByText(
      "If the entered email is associated with an account, instructions to reset your password have been sent.",
    ),
  ).toBeVisible();
});

test("creates a reset token and sends a matching password reset email", async ({
  page,
}) => {
  const user = await createTestUser();
  try {
    await goToForgotPassword(page);
    await page.getByLabel("Email").fill(user.email);
    await page.getByRole("button", { name: "Send Reset Link" }).click();
    await expect(
      page.getByText(
        "If the entered email is associated with an account, instructions to reset your password have been sent.",
      ),
    ).toBeVisible();

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: {
        userId: user.id,
      },
    });
    expect(resetToken).not.toBeNull();
    expect(resetToken?.userId).toBe(user.id);
    expect(resetToken?.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(resetToken?.expiresAt.getTime()).toBeGreaterThan(Date.now());

    const sentEmail = await readCapturedEmail(user.email);
    expect(sentEmail.to).toEqual(user.email);
    expect(sentEmail.subject).toBe("Reset your password");
    expect(sentEmail.html).toContain("/reset-password?token=");

    const parsedResetUrl = await getPasswordResetUrl(user.email);

    expect(parsedResetUrl.origin).toBe(new URL(process.env.APP_URL!).origin);
    expect(parsedResetUrl.pathname).toBe("/reset-password");

    const token = parsedResetUrl.searchParams.get("token");
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    const tokenHash = crypto.createHash("sha256").update(token!).digest("hex");
    expect(tokenHash).toBe(resetToken?.tokenHash);
  } finally {
    try {
      await prisma.user.delete({
        where: {
          id: user.id,
        },
      });
    } finally {
      await deleteCapturedEmail(user.email);
    }
  }
});

test("requesting a new password reset invalidates the previous token", async ({
  page,
}) => {
  const user = await createTestUser();
  try {
    await goToForgotPassword(page);
    await page.getByLabel("Email").fill(user.email);
    await page.getByRole("button", { name: "Send Reset Link" }).click();
    await expect(
      page.getByText(
        "If the entered email is associated with an account, instructions to reset your password have been sent.",
      ),
    ).toBeVisible();

    const firstResetUrl = await getPasswordResetUrl(user.email);
    const firstResetToken = await prisma.passwordResetToken.findUnique({
      where: {
        userId: user.id,
      },
    });

    await goToForgotPassword(page);
    await page.getByLabel("Email").fill(user.email);
    await page.getByRole("button", { name: "Send Reset Link" }).click();
    await expect(
      page.getByText(
        "If the entered email is associated with an account, instructions to reset your password have been sent.",
      ),
    ).toBeVisible();

    const secondResetUrl = await getPasswordResetUrl(user.email);
    const secondResetToken = await prisma.passwordResetToken.findUnique({
      where: {
        userId: user.id,
      },
    });

    expect(firstResetToken).not.toBe(null);
    expect(secondResetToken).not.toBe(null);
    expect(firstResetToken?.tokenHash).not.toBe(secondResetToken?.tokenHash);
    expect(firstResetUrl.toString()).not.toBe(secondResetUrl.toString());

    const oldTokenCount = await prisma.passwordResetToken.count({
      where: {
        tokenHash: firstResetToken!.tokenHash,
      },
    });
    expect(oldTokenCount).toBe(0);

    const userTokenCount = await prisma.passwordResetToken.count({
      where: {
        userId: user.id,
      },
    });
    expect(userTokenCount).toBe(1);

    await page.goto(firstResetUrl.toString());
    await expect(page.getByText("There is no token.")).toBeVisible();
    await expect(
      page.getByLabel("Password", { exact: true }),
    ).not.toBeVisible();

    await page.goto(secondResetUrl.toString());
    await expect(page).toHaveURL(secondResetUrl.toString());
    const passwordInput = page.getByLabel("Password", { exact: true });
    const confirmPasswordInput = page.getByLabel("Confirm Password");
    const submitButton = page.getByRole("button", { name: "Reset Password" });

    await expect(passwordInput).toBeVisible();
    await expect(confirmPasswordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
  } finally {
    try {
      await prisma.user.delete({
        where: {
          id: user.id,
        },
      });
    } finally {
      await deleteCapturedEmail(user.email);
    }
  }
});

test("successfully resets the user's password using a valid reset token", async ({
  page,
}) => {
  const oldPassword = "TestPassword123";
  const newPassword = "NewPassword123";
  const user = await createTestUser(oldPassword);
  try {
    await goToForgotPassword(page);
    await page.getByLabel("Email").fill(user.email);
    await page.getByRole("button", { name: "Send Reset Link" }).click();
    await expect(
      page.getByText(
        "If the entered email is associated with an account, instructions to reset your password have been sent.",
      ),
    ).toBeVisible();

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: {
        userId: user.id,
      },
    });
    expect(resetToken).not.toBe(null);

    const resetUrl = await getPasswordResetUrl(user.email);
    await page.goto(resetUrl.toString());
    await page.getByLabel("Password", { exact: true }).fill(newPassword);
    await page.getByLabel("Confirm Password").fill(newPassword);
    await page.getByRole("button", { name: "Reset Password" }).click();

    await expect(page).toHaveURL("/login");
    const resetTokenCount = await prisma.passwordResetToken.count({
      where: {
        tokenHash: resetToken!.tokenHash,
      },
    });
    expect(resetTokenCount).toBe(0);

    await page.goto(resetUrl.toString());
    await expect(page.getByText("There is no token.")).toBeVisible();
    await expect(
      page.getByLabel("Password", { exact: true }),
    ).not.toBeVisible();

    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill(oldPassword);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Invalid email or password")).toBeVisible();

    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill(newPassword);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL("/applications");
  } finally {
    try {
      await prisma.user.delete({
        where: {
          id: user.id,
        },
      });
    } finally {
      await deleteCapturedEmail(user.email);
    }
  }
});

test("rejects password reset requests without a token", async ({ page }) => {
  await page.goto("/reset-password");
  await expect(page.getByText("There is no token.")).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).not.toBeVisible();
});

test("rejects password reset requests with an invalid token", async ({
  page,
}) => {
  const invalidToken = crypto.randomBytes(32).toString("hex");
  await page.goto(`/reset-password?token=${invalidToken}`);
  await expect(page.getByText("There is no token.")).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).not.toBeVisible();
});

test("rejects password reset requests with an expired token", async ({
  page,
}) => {
  const user = await createTestUser();
  try {
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() - 60 * 60 * 1000),
      },
    });
    await page.goto(`/reset-password?token=${token}`);
    await expect(
      page.getByText("This verification link has expired."),
    ).toBeVisible();
    await expect(
      page.getByLabel("Password", { exact: true }),
    ).not.toBeVisible();
  } finally {
    await prisma.user.delete({
      where: {
        id: user.id,
      },
    });
  }
});

test("rejects password reset when token expires before form submission", async ({
  page,
}) => {
  const oldPassword = "TestPassword123";
  const newPassword = "NewPassword123";
  const user = await createTestUser(oldPassword);
  try {
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await page.goto(`/reset-password?token=${token}`);

    await page.getByLabel("Password", { exact: true }).fill(newPassword);
    await page.getByLabel("Confirm Password").fill(newPassword);

    await prisma.passwordResetToken.update({
      where: {
        tokenHash,
      },
      data: {
        expiresAt: new Date(Date.now() - 60 * 60 * 1000),
      },
    });
    await page.getByRole("button", { name: "Reset Password" }).click();
    await expect(page.getByText("The reset link has expired.")).toBeVisible();

    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill(newPassword);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Invalid email or password")).toBeVisible();

    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill(oldPassword);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL("/applications");
  
  } finally {
    await prisma.user.delete({
      where: {
        id: user.id,
      },
    });
  }
});
