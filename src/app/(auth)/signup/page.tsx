import Link from "next/link";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/forms/AuthForms";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata = { title: "Sign up" };

export default async function Page() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <>
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <p className="mb-6 mt-1 text-sm text-charcoal-500">Start a milestone goal in a few minutes.</p>
      <SignupForm />
      <p className="mt-6 text-center text-sm text-charcoal-500">
        Already have an account? <Link href="/login" className="font-medium text-forest-700 underline">Log in</Link>
      </p>
    </>
  );
}
