/* eslint-disable @next/next/no-img-element */
import { MilestoneIcon } from "@/components/ui/MilestoneIcon";
import type { MilestoneKey } from "@/lib/constants";
import { cn } from "@/lib/cn";

export function CoverImage({ src, category, className }: { src: string | null; category: MilestoneKey; className?: string }) {
  if (src) return <img src={src} alt="" className={cn("w-full object-cover", className)} />;
  return (
    <div className={cn("grid w-full place-items-center bg-forest-800 text-gold-300", className)}>
      <MilestoneIcon name={category} className="h-12 w-12" strokeWidth={1.5} />
    </div>
  );
}
