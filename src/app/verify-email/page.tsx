import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import crypto from "node:crypto";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (!token) {
    return <div>There is no token.</div>;
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const returnedToken = await prisma.verificationToken.findUnique({
    where: {
      tokenHash: tokenHash,
    },
    include: {
      user: true,
    },
  });

  if (!returnedToken) {
    return <div>There is no token.</div>;
  }

  if (returnedToken.expiresAt < new Date()) {
    return <div>This verification link has expired.</div>;
  }

  await prisma.$transaction(async (tx) => {
    
    await tx.user.update({
      where: {
        id: returnedToken.userId,
      },
      data: {
        emailVerifiedAt: new Date(),
      },
    });

    await tx.verificationToken.delete({
      where: {
        id: returnedToken.id,
      },
    });
  });
  redirect("/login?")
}
