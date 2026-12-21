import Link from "next/link";
import { ResetPasswordForm } from "@/components/forms/AuthForms";
import { Alert } from "@/components/ui/form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata = { title: "Choose a new password" };

export default async function Page() {
  // The email link signs the user in temporarily via /auth/callback.
  const user = await getCurrentUser();
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Choose a new password</h1>
      {user ? (
        <ResetPasswordForm />
      ) : (
        <Alert>
          This reset link is invalid or has expired. <Link href="/forgot-password" className="underline">Request a new one</Link>.
        </Alert>
      )}
    </>
  );
}
