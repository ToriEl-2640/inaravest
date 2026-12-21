import { cn } from "@/lib/cn";

export function ProgressBar({ percent, className }: { percent: number; className?: string }) {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label="Goal progress"
      className={cn("h-2.5 w-full overflow-hidden rounded-full bg-forest-100", className)}
    >
      <div className="h-full rounded-full bg-forest-600" style={{ width: `${value}%` }} />
    </div>
  );
}
