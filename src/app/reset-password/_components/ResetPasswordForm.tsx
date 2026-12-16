"use client"

import { useActionState } from "react";
import { resetPassword, ResetPasswordState } from "../action";

const initialState: ResetPasswordState = {
  errors: {},
};

interface Props {
  token: string;
}
export function ResetPasswordForm({ token }: Props) {
  const [state, actionForm, isPending] = useActionState(
    resetPassword,
    initialState,
  );
  return (
    <form action={actionForm} className="flex flex-col justify-center items-center gap-3 h-screen">
      {state.errors.general?.[0] && (
        <p className="text-red-700 bg-white px-5 rounded-2xl">
          {state.errors.general[0]}
        </p>
      )}
      <input name="token" type="hidden" value={token} />
      <label htmlFor="password" className="sr-only">
        Password
      </label>
      <input
        id="password"
        type="password"
        name="password"
        className="bg-white px-30 py-3 placeholder:italic text-black/90"
        placeholder="Enter your password"
      />
      {state.errors.password?.[0] && (
        <p className="text-red-700 bg-white px-5 rounded-2xl">
          {state.errors.password[0]}
        </p>
      )}
      <label htmlFor="confirmPassword" className="sr-only">
        Confirm Password
      </label>
      <input
        id="confirmPassword"
        type="password"
        name="confirmPassword"
        className="bg-white px-30 py-3 placeholder:italic text-black/90"
        placeholder="Confirm your password"
      />
      {state.errors.confirmPassword?.[0] && (
        <p className="text-red-700 bg-white px-5 rounded-2xl">
          {state.errors.confirmPassword[0]}
        </p>
      )}

      <button
        type="submit"
        className="bg-blue-700 px-4 py-2 rounded-full"
        disabled={isPending}
      >
        {isPending ? "Resetting Password..." : "Reset Password"}
      </button>
    </form>
  );
}
