import { resendVerificationEmail } from "./action";

export default async function CheckEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email: string }>;
}) {
    const { email } = await searchParams;
  return (
    <section className="bg-gray-50 flex items-center justify-center min-h-screen p-4">
      <div className="max-w-md w-full mb-30 bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-50 text-blue-600 rounded-full mb-6">
          <svg
            xmlns="http://w3.org"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="w-8 h-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Check your email
        </h1>

        <p className="text-gray-600 mb-6">
          We have sent a verification link to your account email address. Please
          click the link to secure your account.
        </p>

        <div className="text-sm text-gray-500">
          <span>Didn&apos;t receive the email?{" "}</span>
          <form action={resendVerificationEmail}>
            <input name="email" type="hidden" value={email ?? ""} />
            <button
              type="submit"
              className="font-medium text-blue-600 hover:text-blue-700 hover:underline focus:outline-none transition"
            >
              Click to resend
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
