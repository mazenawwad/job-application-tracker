"use server";

import { Prisma } from "@/generated/prisma/client";
import { sendVerificationEmail } from "@/lib/email/send-verification-email";
import prisma from "@/lib/prisma";
import { userSchema } from "@/lib/validations/users/user";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import z from "zod";

export type SignUpState = {
  errors: {
    general?: string[];
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
};

export async function signUp(
  _previousState: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
  const rawData = {
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const result = userSchema.safeParse(rawData);

  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      errors: errors.fieldErrors,
    };
  }
  const passwordHash = await bcrypt.hash(result.data.password, 12);

  const verificationToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  try {
    await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: result.data.email,
          passwordHash,
        },
      });

      await tx.verificationToken.create({
        data: {
          userId: newUser.id,
          tokenHash,
          expiresAt,
        },
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002")
        return {
          errors: {
            email: ["This email is already taken."],
          },
        };
    }
    return {
      errors: {
        general: ["Something went wrong. Please retry."],
      },
    };
  }
  await sendVerificationEmail(result.data.email, verificationToken);
  redirect(`/check-email?email=${encodeURIComponent(result.data.email)}`);
  return {
    errors: {},
  };
}
