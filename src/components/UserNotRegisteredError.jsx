import { TriangleAlert } from "lucide-react";

export function UserNotRegisteredError() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-5">
          <TriangleAlert className="w-7 h-7 text-amber-500" />
        </div>
        <h1 className="text-xl font-bold text-stone-900">We couldn't find your account</h1>
        <p className="text-stone-500 text-sm mt-2">
          Something went wrong while checking your registration. Try the steps below:
        </p>
        <ol className="text-left text-sm text-stone-600 mt-6 space-y-2 list-decimal list-inside bg-stone-50 rounded-2xl p-5">
          <li>Refresh the page and try again.</li>
          <li>Log out and log back in.</li>
          <li>Make sure you're using the email you registered with.</li>
          <li>If the problem continues, contact support.</li>
        </ol>
        <a
          href="/login"
          className="inline-block mt-6 h-11 px-6 rounded-2xl bg-primary text-primary-foreground font-semibold leading-[44px]"
        >
          Back to Login
        </a>
      </div>
    </div>
  );
}
