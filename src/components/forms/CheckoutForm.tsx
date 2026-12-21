"use client";

import { useActionState, useState } from "react";
import { createContributionAction } from "@/app/actions/contributions";
import { Alert, Field, SubmitButton, TextArea } from "@/components/ui/form";
import { QUICK_AMOUNTS_NGN } from "@/lib/constants";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/cn";
import type { FormState } from "@/lib/actions-util";

export function CheckoutForm({ slug, goalTitle, initialAmount }: { slug: string; goalTitle: string; initialAmount?: number }) {
  const [state, action] = useActionState(createContributionAction, {} as FormState);
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(initialAmount ? String(initialAmount) : "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [anon, setAnon] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const e = state.fieldErrors ?? {};
  const amt = Number(amount);

  function next() {
    setLocalError(null);
    if (step === 1 && (!Number.isInteger(amt) || amt < 100)) return setLocalError("Enter an amount of at least ₦100.");
    if (step === 1 && amt > 5_000_000) return setLocalError("The maximum is ₦5,000,000 per contribution.");
    if (step === 2 && name.trim().length < 2) return setLocalError("Enter your name.");
    if (step === 2 && !/^\S+@\S+\.\S+$/.test(email.trim())) return setLocalError("Enter a valid email address.");
    setStep(step + 1);
  }

  return (
    <form action={action} className="space-y-5" onKeyDown={(ev) => { if (ev.key === "Enter" && (ev.target as HTMLElement).tagName !== "TEXTAREA") { ev.preventDefault(); if (step < 3) next(); } }}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="amount" value={amount} />
      <input type="hidden" name="name" value={name} />
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="message" value={message} />
      <input type="hidden" name="isAnonymous" value={anon ? "true" : "false"} />

      <p className="text-sm text-charcoal-500">Step {step} of 3: <strong>{["Amount", "Your details", "Review and pay"][step - 1]}</strong></p>
      {(localError || state.error) && <Alert>{localError ?? state.error}</Alert>}

      {step === 1 && (
        <div>
          <h2 className="text-xl font-semibold">Choose an amount</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {QUICK_AMOUNTS_NGN.map((n) => (
              <button type="button" key={n} onClick={() => setAmount(String(n))} className={cn("min-h-12 rounded-xl border text-sm font-semibold", amt === n ? "border-forest-700 bg-forest-800 text-white" : "border-forest-900/15 bg-white hover:bg-forest-50")}>
                {formatNaira(n * 100)}
              </button>
            ))}
          </div>
          <div className="mt-4">
            <label htmlFor="custom-amount" className="mb-1.5 block text-sm font-medium">Or enter your own amount (₦)</label>
            <input id="custom-amount" type="number" inputMode="numeric" min={100} step={1} value={amount} onChange={(ev) => setAmount(ev.target.value)} className="min-h-11 w-full rounded-xl border border-forest-900/15 bg-white px-4 text-base" />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your details</h2>
          <Field label="Your name" name="_name" value={name} onChange={(ev) => setName(ev.target.value)} autoComplete="name" error={e.name} />
          <Field label="Email address" name="_email" type="email" value={email} onChange={(ev) => setEmail(ev.target.value)} autoComplete="email" hint="For your receipt. It is never shown publicly." error={e.email} />
          <TextArea label="Message (optional)" name="_message" value={message} onChange={(ev) => setMessage(ev.target.value)} maxLength={300} hint={`${message.length}/300`} error={e.message} />
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={anon} onChange={(ev) => setAnon(ev.target.checked)} className="mt-1 h-4 w-4 accent-forest-700" />
            <span>Contribute anonymously. Your name will not be shown on the public page.</span>
          </label>
        </div>
      )}

      {step === 3 && (
        <div>
          <h2 className="text-xl font-semibold">Review your contribution</h2>
          <dl className="card mt-4 grid grid-cols-2 gap-y-3 p-5 text-sm">
            <dt className="text-charcoal-500">Goal</dt><dd className="text-right font-medium">{goalTitle}</dd>
            <dt className="text-charcoal-500">Amount</dt><dd className="text-right text-lg font-semibold">{formatNaira(amt * 100)}</dd>
            <dt className="text-charcoal-500">Name</dt><dd className="text-right">{name}</dd>
            <dt className="text-charcoal-500">Email</dt><dd className="text-right">{email}</dd>
            <dt className="text-charcoal-500">Shown publicly as</dt><dd className="text-right">{anon ? "Anonymous" : name}</dd>
            {message && (<><dt className="text-charcoal-500">Message</dt><dd className="text-right">{message}</dd></>)}
          </dl>
          <div className="mt-4 rounded-xl border border-gold-500/50 bg-gold-300/25 p-3 text-xs text-charcoal-700">
            <strong>Test mode.</strong> On the next screen you can simulate a payment. No real money is charged, and nothing is invested.
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => { setLocalError(null); setStep(Math.max(1, step - 1)); }} className={cn("min-h-11 rounded-xl px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50", step === 1 && "invisible")}>Back</button>
        {step < 3 ? (
          <button type="button" onClick={next} className="min-h-11 rounded-xl bg-forest-800 px-6 text-sm font-semibold text-white hover:bg-forest-700">Continue</button>
        ) : (
          <SubmitButton variant="gold" pendingText="Starting payment...">Continue to simulated payment</SubmitButton>
        )}
      </div>
    </form>
  );
}
