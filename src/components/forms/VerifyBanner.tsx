"use client";

import { useActionState } from "react";
import { resendVerificationAction } from "@/app/actions/auth";
import { Alert, SubmitButton } from "@/components/ui/form";
import type { FormState } from "@/lib/actions-util";

export function VerifyBanner({ email, highlight }: { email: string; highlight?: boolean }) {
  const [s, action] = useActionState(resendVerificationAction, {} as FormState);
  return (
    <div className="mb-6">
      <Alert tone={highlight ? "warning" : "info"}>
        <p className="font-medium">Verify your email to publish goals.</p>
        <p className="mt-1">We sent a link to {email}.</p>
        {s.message && <p className="mt-2 text-forest-700">{s.message}</p>}
        {s.error && <p className="mt-2 text-red-700">{s.error}</p>}
        <form action={action} className="mt-3">
          <SubmitButton variant="secondary" pendingText="Sending...">Resend verification email</SubmitButton>
        </form>
      </Alert>
    </div>
  );
}
