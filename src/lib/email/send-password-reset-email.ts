import { sendEmail } from "./send-email";

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetPasswordUrl = `${process.env.APP_URL}/reset-password?token=${token}`;
  await sendEmail({
    to: email,
    subject: "Reset your password",
    html: `
      <div style="background-color: #0056b3; color: #ffffff; padding: 24px; border-radius: 8px; font-family: Arial, sans-serif; text-align: center;">
        <p style="margin: 0 0 16px 0; font-size: 16px; color: #ffffff;">Click the link below in order to reset your password.  </p>
        
        <a href="${resetPasswordUrl}" style="display: inline-block; background-color: #ffffff; color: #0056b3; padding: 12px 24px; font-weight: bold; text-decoration: none; border-radius: 4px; margin-bottom: 16px; font-size: 16px;">
          Click here to be redirected to password reset form.
        </a>
        
        <p style="margin: 0; font-size: 14px; color: #e0e0e0;">This wasn't you? Just ignore this email</p>
      </div>
      `,
  });
}
