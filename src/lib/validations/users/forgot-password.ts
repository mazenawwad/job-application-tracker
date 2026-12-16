import z from "zod";

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z.email({
        error: "Please enter a valid email address.",
      }),
    ),
});
