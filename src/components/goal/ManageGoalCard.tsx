import Link from "next/link";
import { CoverImage } from "./CoverImage";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusBadge } from "@/components/ui/misc";
import { MILESTONES, type MilestoneKey } from "@/lib/constants";
import { formatNaira } from "@/lib/money";
import type { GoalView } from "@/lib/queries";

export function ManageGoalCard({ goal }: { goal: GoalView }) {
  const label = MILESTONES.find((m) => m.key === goal.category)?.label;
  return (
    <article className="card overflow-hidden">
      <CoverImage src={goal.coverImage} category={goal.category as MilestoneKey} className="h-36" />
      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{label}</p>
          <StatusBadge status={goal.status} />
        </div>
        <h3 className="mt-1 text-lg font-semibold">{goal.title}</h3>
        <dl className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
          <dt className="text-charcoal-500">Target</dt>
          <dd className="text-right font-medium">{formatNaira(goal.targetKobo)}</dd>
          <dt className="text-charcoal-500">Raised</dt>
          <dd className="text-right font-medium">{formatNaira(goal.raisedKobo)}</dd>
          <dt className="text-charcoal-500">Remaining</dt>
          <dd className="text-right font-medium">{formatNaira(goal.remainingKobo)}</dd>
        </dl>
        <ProgressBar percent={goal.percent} className="mt-4" />
        <div className="mt-2 flex justify-between text-xs text-charcoal-500">
          <span>{goal.percent}% funded</span>
          <span>{goal.contributors} {goal.contributors === 1 ? "contributor" : "contributors"}</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href={`/goals/${goal.id}`} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-forest-800 text-sm font-semibold text-white hover:bg-forest-700">Manage</Link>
          <Link href={`/gift/${goal.slug}`} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-forest-800/20 text-sm font-semibold text-forest-800 hover:bg-forest-50">View public page</Link>
        </div>
      </div>
    </article>
  );
}
