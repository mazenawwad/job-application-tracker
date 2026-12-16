"use client";

import { useActionState } from "react";
import { forgotPassword, ForgotPasswordState } from "../action";

const initialState: ForgotPasswordState = {
  errors: {},
  success: false,
};

export default function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    forgotPassword,
    initialState,
  );
  const errorMessage = state.errors.email?.[0] ?? state.errors.general?.[0];
  return (
    <form
      noValidate
      action={formAction}
      className="h-screen flex justify-center items-center flex-col gap-3"
    >
      <label htmlFor="email" className="sr-only">
        Email
      </label>
      <input
        type="email"
        name="email"
        id="email"
        placeholder="johndoe@mail.com"
        className="bg-white px-30 py-3 placeholder:italic text-black/90"
      />
      {errorMessage && (
        <p className="text-red-700 bg-white px-5 rounded-2xl">{errorMessage}</p>
      )}
      <button
        disabled={isPending}
        type="submit"
        className="bg-orange-500 px-4 py-2 rounded-full"
      >
        {isPending ? "Sending Reset Link..." : "Send Reset Link"}
      </button>
      {state.success && (
        <p className="bg-green-700 text-white px-5 rounded-2xl">
          If the entered email is associated with an account, instructions to
          reset your password have been sent.
        </p>
      )}
    </form>
  );
}
