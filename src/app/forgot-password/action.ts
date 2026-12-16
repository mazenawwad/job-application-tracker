"use server";

import prisma from "@/lib/prisma";
import z from "zod";
import crypto from "node:crypto";
import { sendPasswordResetEmail } from "@/lib/email/send-password-reset-email";
import { forgotPasswordSchema } from "@/lib/validations/users/forgot-password";

export type ForgotPasswordState = {
  errors: {
    general?: string[];
    email?: string[];
  };
  success?: boolean;
};

export async function forgotPassword(
  _previousState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const result = forgotPasswordSchema.safeParse({email: formData.get("email")});

  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      errors: errors.fieldErrors,
      success: false,
    };
  }
  const user = await prisma.user.findUnique({
    where: {
      email: result.data.email,
    },
  });
  if (user) {
    const resetPasswordToken = crypto.randomBytes(32).toString("hex");
    const resetPasswordTokenHash = crypto
      .createHash("sha256")
      .update(resetPasswordToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 60 * 60 * 24 * 1000)
    await prisma.passwordResetToken.upsert({
      where: {
        userId: user.id,
      },
      update: {
        tokenHash: resetPasswordTokenHash,
        expiresAt,
      },
      create: {
        userId: user.id,
        tokenHash: resetPasswordTokenHash,
        expiresAt,
      },
    });

    await sendPasswordResetEmail(user.email, resetPasswordToken);
  }

  return {
    errors: {},
    success: true,
  };
}
