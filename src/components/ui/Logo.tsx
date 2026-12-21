import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2", className)} aria-label="InaraVest home">
      <span
        className={cn(
          "grid h-8 w-8 place-items-center rounded-lg font-display text-lg font-bold",
          light ? "bg-gold-500 text-forest-950" : "bg-forest-800 text-gold-300",
        )}
      >
        I
      </span>
      <span className={cn("font-display text-xl font-semibold", light ? "text-white" : "text-forest-900")}>
        InaraVest
      </span>
    </Link>
  );
}
