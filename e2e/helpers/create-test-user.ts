import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function createTestUser(password = "TestPassword123") {
  const id = nanoid(10);
  const email = `user-${id}@example.com`.toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);

  return await prisma.user.create({
    data: {
      email,
      passwordHash,
      emailVerifiedAt: new Date(),
    },
  });
}
