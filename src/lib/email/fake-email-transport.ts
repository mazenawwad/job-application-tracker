import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { type OutgoingEmail } from "./types";

const directory = path.join(process.cwd(), ".e2e-emails");

function getEmailFilePath(email: string): string {
  const fileName = createHash("sha256").update(email).digest("hex");
  return path.join(directory, `${fileName}.json`);
}

function assertE2EEnvironment(): void {
  if (process.env.E2E_TESTING !== "true") {
    throw new Error(
      "Fake email transport is only available during E2E testing.",
    );
  }
}

export async function captureEmail(email: OutgoingEmail) {
  assertE2EEnvironment();
  await mkdir(directory, { recursive: true });
  const filePath = getEmailFilePath(email.to);
  const emailJson = JSON.stringify(email);
  await writeFile(filePath, emailJson, "utf8");
}

export async function readCapturedEmail(email: string): Promise<OutgoingEmail> {
  assertE2EEnvironment();
  const filePath = getEmailFilePath(email);
  const content = await readFile(filePath, "utf8");
  const parsedContent = JSON.parse(content);
  return parsedContent as OutgoingEmail;
}

export async function deleteCapturedEmail(email: string): Promise<void> {
  assertE2EEnvironment();
  const filePath = getEmailFilePath(email);
  try {
    await rm(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
}
