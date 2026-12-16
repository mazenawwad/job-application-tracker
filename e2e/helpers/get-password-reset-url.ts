import { readCapturedEmail } from "@/lib/email/fake-email-transport";

export async function getPasswordResetUrl(email: string): Promise<URL> {
  const sentEmail = await readCapturedEmail(email);
  const match = sentEmail.html.match(
    /href="([^"]*\/reset-password\?token=[^"]+)"/,
  );
  if (!match) {
    throw new Error("Password reset URL not found in captured email.");
  }
  const resetUrl = match[1];
  const parsedResetUrl = new URL(resetUrl);
  return parsedResetUrl;
}
