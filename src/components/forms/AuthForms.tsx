"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, Field, SubmitButton } from "@/components/ui/form";
import { forgotPasswordAction, loginAction, resetPasswordAction, signupAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/actions-util";

const empty: FormState = {};

export function SignupForm() {
  const [s, action] = useActionState(signupAction, empty);
  const e = s.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {s.error && <Alert>{s.error}</Alert>}
      {s.message && <Alert tone="success">{s.message}</Alert>}
      <Field label="Full name" name="fullName" autoComplete="name" error={e.fullName} required />
      <Field label="Email" name="email" type="email" autoComplete="email" error={e.email} required />
      <Field label="Phone number (optional)" name="phoneNumber" type="tel" autoComplete="tel" placeholder="0803 123 4567" error={e.phoneNumber} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" error={e.password} hint="At least 8 characters, with a letter and a number." required />
      <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" error={e.confirmPassword} required />
      <div>
        <label className="flex items-start gap-3 text-sm text-charcoal-600">
          <input type="checkbox" name="terms" className="mt-1 h-4 w-4 accent-forest-700" />
          <span>
            I agree to the <Link href="/terms" className="underline">Terms</Link> and{" "}
            <Link href="/privacy" className="underline">Privacy Policy</Link>.
          </span>
        </label>
        {e.terms && <p role="alert" className="mt-1 text-xs text-red-600">{e.terms}</p>}
      </div>
      <SubmitButton pendingText="Creating account..." className="w-full">Create account</SubmitButton>
    </form>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [s, action] = useActionState(loginAction, empty);
  const e = s.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {s.error && <Alert>{s.error}</Alert>}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" name="email" type="email" autoComplete="email" error={e.email} required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" error={e.password} required />
      <div className="text-right text-sm">
        <Link href="/forgot-password" className="text-forest-700 underline">Forgot password?</Link>
      </div>
      <SubmitButton pendingText="Logging in..." className="w-full">Log in</SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [s, action] = useActionState(forgotPasswordAction, empty);
  return (
    <form action={action} className="space-y-4" noValidate>
      {s.error && <Alert>{s.error}</Alert>}
      {s.message && <Alert tone="success">{s.message}</Alert>}
      <Field label="Email" name="email" type="email" autoComplete="email" error={s.fieldErrors?.email} required />
      <SubmitButton pendingText="Sending..." className="w-full">Send reset link</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [s, action] = useActionState(resetPasswordAction, empty);
  const e = s.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {s.error && <Alert>{s.error}</Alert>}
      <Field label="New password" name="password" type="password" autoComplete="new-password" error={e.password} hint="At least 8 characters, with a letter and a number." required />
      <Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" error={e.confirmPassword} required />
      <SubmitButton pendingText="Saving..." className="w-full">Set new password</SubmitButton>
    </form>
  );
}
