import { describe, expect, it } from "vitest";
import { ResetPasswordSchema } from "./reset-password";

const validPasswords = {
  password: "Password123",
  confirmPassword: "Password123"
};

describe("resetPasswordSchema", () => {
  it("accepts valid passwords that match", ()=>{
    const userData = ResetPasswordSchema.safeParse(validPasswords)
    expect(userData.success).toBe(true);
  })

  it.each([
    [
      "a password shorter than 8 chars",
      {
        password: "A1" + "a".repeat(5),
        confirmPassword: "A1" + "a".repeat(5),
      },
    ],
    [
      "a password longer than 72 chars",
      {
        password: "A1" + "a".repeat(71),
        confirmPassword: "A1" + "a".repeat(71),
      },
    ],
    [
      "a password with no uppercase letters",
      { password: "password1", confirmPassword: "password1" },
    ],
    [
      "a password with no numbers",
      { password: "Password", confirmPassword: "Password" },
    ],
    ["passwords that do not match", { password: "Password123",confirmPassword: "Different1" }],
  ])("rejects %s", (_description, object) => {
    const userData = ResetPasswordSchema.safeParse(object);
    expect(userData.success).toBe(false);
  });
});
