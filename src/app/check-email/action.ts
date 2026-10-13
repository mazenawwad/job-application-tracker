"use server";

import { sendVerificationEmail } from "@/lib/email/send-verification-email";
import prisma from "@/lib/prisma";
import crypto from "node:crypto";

export async function resendVerificationEmail(formData: FormData) {
  const email = formData.get("email");
  if (typeof email !== "string") {
    return;
  }
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    return;
  }
  if (user.emailVerifiedAt) {
    return;
  }
  const verificationToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  await prisma.verificationToken.upsert({
    where: {
      userId: user.id,
    },
    update: {
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 24 * 1000)
    },
    create: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 24 * 1000)
    }
  })


  await sendVerificationEmail(user.email, verificationToken);
}
