"use server"

import prisma from "@/lib/prisma";
import { ResetPasswordSchema } from "@/lib/validations/users/reset-password";
import bcrypt from "bcryptjs";
import z from "zod";
import crypto from "node:crypto";
import { redirect } from "next/navigation";

export type ResetPasswordState = {
  errors: {
    general?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
};

export async function resetPassword(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const rawData = {
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const token = formData.get("token");
  if (typeof token !== "string" || !token) {
    return {
      errors: {
        general: ["Invalid reset link."],
      },
    };
  }
  const result = ResetPasswordSchema.safeParse(rawData);

  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      errors: errors.fieldErrors,
    };
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const returnedToken = await prisma.passwordResetToken.findUnique({
    where: {
      tokenHash,
    },
    include: {
      user: true,
    },
  });

  if (!returnedToken) {
    return {
      errors: {
        general: ["There is no token."],
      },
    };
  }

  if (returnedToken.expiresAt < new Date()) {
    return {
      errors: {
        general: ["The reset link has expired."],
      },
    };
  }

  const passwordHash = await bcrypt.hash(result.data.password, 12);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: {
        id: returnedToken.userId,
      },
      data: {
        passwordHash,
      },
    });

    await tx.passwordResetToken.delete({
      where: {
        id: returnedToken.id,
      },
    });
  });

  redirect("/login")

  return {
    errors: {},
  };
}
