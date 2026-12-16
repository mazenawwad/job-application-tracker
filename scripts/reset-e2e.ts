import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

function assertSafeDatabaseReset(): void {
  if (process.env.E2E_TESTING !== "true") {
    throw new Error("Database reset is only available during E2E testing.");
  }
  if(!process.env.DATABASE_URL){
    throw new Error("Database URL is missing.")
  }
  const parsedUrl = new URL(process.env.DATABASE_URL)
if (
  parsedUrl.pathname !== "/job_tracker_test" ||
  parsedUrl.hostname !== "localhost" ||
  parsedUrl.port !== "5432" ||
  parsedUrl.protocol !== "postgresql:"
) {
  throw new Error(
    "Database reset is only available on the designated test database.",
  );
}
}
async function resetE2EDatabase() {
  assertSafeDatabaseReset();
  try {
    const applicationResult = await prisma.application.deleteMany();
    const userResult = await prisma.user.deleteMany();

    console.log(`Deleted ${applicationResult.count} applications`);
    console.log(`Deleted ${userResult.count} users`);

    const passwordHash = await bcrypt.hash("testpass", 12);

    await prisma.user.create({
      data: {
        email: "test@test.com",
        passwordHash,
        emailVerifiedAt: new Date(),
      },
    });

    console.log("E2E user ready");
  } finally {
    await prisma.$disconnect();
  }
}

resetE2EDatabase();
