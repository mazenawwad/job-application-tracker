import { Resend } from "resend";
import { captureEmail } from "./fake-email-transport";
import { type OutgoingEmail } from "./types";

export async function sendEmail(email: OutgoingEmail): Promise<void> {
  const transport = process.env.EMAIL_TRANSPORT ?? "resend";
  const isTesting = process.env.E2E_TESTING === "true";

  if (transport === "fake") {
    if (isTesting) {
      await captureEmail(email);
    } else {
      throw new Error("Fake email transport is only available during testing.");
    }
  } else if (transport === "resend") {
    if (!isTesting) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: "Job Tracker <noreply@mazenawwad.dev>",
        subject: email.subject,
        to: email.to,
        html: email.html,
      });
      if (error) {
        throw new Error(`Failed to send email: ${error.message}`);
      }
    } else {
      throw new Error(
        "Real email transport is not available during E2E testing.",
      );
    }
  } else {
    throw new Error(`Unsupported email transport: ${transport}`);
  }
}
