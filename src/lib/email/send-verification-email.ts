import { sendEmail } from "./send-email";

export async function sendVerificationEmail(email: string, token: string) {
  const verificationUrl = `${process.env.APP_URL}/verify-email?token=${token}`;
  await sendEmail({
    to: email,
    subject: "Verify your email",
    html: `
      <div style="background-color: #0056b3; color: #ffffff; padding: 24px; border-radius: 8px; font-family: Arial, sans-serif; text-align: center;">
        <p style="margin: 0 0 16px 0; font-size: 16px; color: #ffffff;">Click the link below in order to verify your email</p>
        
        <a href="${verificationUrl}" style="display: inline-block; background-color: #ffffff; color: #0056b3; padding: 12px 24px; font-weight: bold; text-decoration: none; border-radius: 4px; margin-bottom: 16px; font-size: 16px;">
          Verify email
        </a>
        
        <p style="margin: 0; font-size: 14px; color: #e0e0e0;">This wasn't you? Just ignore this email</p>
      </div>
      `,
  });
}
