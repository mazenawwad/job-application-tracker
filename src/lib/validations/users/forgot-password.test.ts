import { describe, expect, it } from "vitest";
import { forgotPasswordSchema } from "./forgot-password";

const validEmail = {
  email: "email@example.com",
};

describe("forgotPasswordSchema", () => {
  it("accepts a valid email format", () => {
    const userData = forgotPasswordSchema.safeParse(validEmail);
    expect(userData.success).toBe(true);
  });

  it.each([
    ["an email with a missing username", "@example.com"],
    ["an email without an @ sign", "nodomain.com"],
    ["an email with two @ signs", "email@@example.com"],
    ["an email without a dot", "email@examplecom"],
    ["an empty email", ""],
    ["a whitespace-only email", "   "],
  ])("rejects %s", (_description, email) => {
    const userData = forgotPasswordSchema.safeParse({ email });
    expect(userData.success).toBe(false);
  });

  it("trims and lowercases email", () => {
    const userData = forgotPasswordSchema.safeParse({
      email: "   VaLId@eMaIl.cOM   ",
    });
    expect(userData.success).toBe(true);
    if (userData.success) {
      expect(userData.data.email).toBe("valid@email.com");
    }
  });
});
