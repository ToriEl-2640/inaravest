"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { buttonClasses } from "./Button";

export function SubmitButton({
  children,
  pendingText = "Please wait...",
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: "primary" | "secondary" | "ghost" | "gold";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClasses(variant, cn("w-full sm:w-auto", className))}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {pending ? pendingText : children}
    </button>
  );
}

export function Field({
  label,
  name,
  error,
  hint,
  className,
  ...props
}: { label: string; name: string; error?: string; hint?: string } & React.ComponentProps<"input">) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-charcoal-700">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={cn(
          "min-h-11 w-full rounded-xl border bg-white px-4 text-base text-charcoal-900 placeholder:text-charcoal-400 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20",
          error ? "border-red-500" : "border-forest-900/15",
        )}
        {...props}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-charcoal-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextArea({
  label,
  name,
  error,
  hint,
  ...props
}: { label: string; name: string; error?: string; hint?: string } & React.ComponentProps<"textarea">) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-charcoal-700">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        aria-invalid={!!error}
        className={cn(
          "min-h-28 w-full rounded-xl border bg-white px-4 py-3 text-base text-charcoal-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20",
          error ? "border-red-500" : "border-forest-900/15",
        )}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-charcoal-500">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function Alert({
  tone = "error",
  children,
}: {
  tone?: "error" | "success" | "info" | "warning";
  children: React.ReactNode;
}) {
  const tones = {
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-forest-200 bg-forest-50 text-forest-800",
    info: "border-forest-900/10 bg-white text-charcoal-600",
    warning: "border-gold-400/50 bg-gold-300/20 text-charcoal-700",
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-xl border p-4 text-sm", tones[tone])}>
      {children}
    </div>
  );
}
