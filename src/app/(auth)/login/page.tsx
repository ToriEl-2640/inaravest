import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/AuthForms";
import { Alert } from "@/components/ui/form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata = { title: "Log in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string; error?: string }> }) {
  const sp = await searchParams;
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <>
      <h1 className="text-2xl font-semibold">Welcome back</h1>
      <p className="mb-6 mt-1 text-sm text-charcoal-500">Log in to manage your goals.</p>
      {sp.reset && <div className="mb-4"><Alert tone="success">Password updated. Log in with your new password.</Alert></div>}
      {sp.error === "link" && <div className="mb-4"><Alert>That email link is invalid or has expired. Log in, or request a new one.</Alert></div>}
      <LoginForm next={sp.next} />
      <p className="mt-6 text-center text-sm text-charcoal-500">
        New here? <Link href="/signup" className="font-medium text-forest-700 underline">Create an account</Link>
      </p>
    </>
  );
}
