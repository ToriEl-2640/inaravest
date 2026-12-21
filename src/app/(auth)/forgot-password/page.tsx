import Link from "next/link";
import { ForgotPasswordForm } from "@/components/forms/AuthForms";

export const metadata = { title: "Forgot password" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Reset your password</h1>
      <p className="mb-6 mt-1 text-sm text-charcoal-500">Enter your email and we will send you a reset link.</p>
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-sm"><Link href="/login" className="text-forest-700 underline">Back to log in</Link></p>
    </>
  );
}
