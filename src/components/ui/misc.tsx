import Link from "next/link";
import { cn } from "@/lib/cn";

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "green" | "gold" | "red" | "gray";
  children: React.ReactNode;
}) {
  const tones = {
    neutral: "bg-forest-50 text-forest-700",
    green: "bg-forest-100 text-forest-800",
    gold: "bg-gold-300/40 text-gold-600",
    red: "bg-red-100 text-red-700",
    gray: "bg-charcoal-400/15 text-charcoal-600",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, ["green" | "gold" | "red" | "gray", string]> = {
    ACTIVE: ["green", "Active"],
    COMPLETED: ["gold", "Completed"],
    CLOSED: ["gray", "Closed"],
    DRAFT: ["gray", "Draft"],
    SUCCESS: ["green", "Successful"],
    PENDING: ["gold", "Pending"],
    FAILED: ["red", "Failed"],
    CANCELLED: ["gray", "Cancelled"],
  };
  const [tone, label] = map[status] ?? ["gray", status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-charcoal-500">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-forest-900 sm:text-3xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-charcoal-400">{hint}</p>}
    </div>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="card p-10 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-500">{text}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-forest-800 px-5 text-sm font-semibold text-white hover:bg-forest-700"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function TestModeNotice({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-gold-500/50 bg-gold-300/25 p-3 text-xs text-charcoal-700", className)}>
      <strong>Test mode.</strong> Payments are simulated. No real money is charged, received or invested.
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1 text-charcoal-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
