import prisma from "@/lib/prisma";
import crypto from "node:crypto";
import { ResetPasswordForm } from "./_components/ResetPasswordForm";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    return <div>There is no token.</div>;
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
    return <div>There is no token.</div>;
  }

  if (returnedToken.expiresAt < new Date()) {
    return <div>This verification link has expired.</div>;
  }
  return <section>
    <ResetPasswordForm token={token}/>
  </section>;
}
