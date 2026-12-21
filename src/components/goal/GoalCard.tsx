import Link from "next/link";
import { MilestoneIcon } from "@/components/ui/MilestoneIcon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { MILESTONES, type MilestoneKey } from "@/lib/constants";
import { formatNaira, percentComplete } from "@/lib/money";

export type GoalCardData = {
  slug: string;
  title: string;
  celebrant: string;
  category: MilestoneKey;
  targetKobo: number;
  raisedKobo: number;
  contributors: number;
};

export function GoalCard({ goal }: { goal: GoalCardData }) {
  const pct = percentComplete(goal.raisedKobo, goal.targetKobo);
  const label = MILESTONES.find((m) => m.key === goal.category)?.label ?? "Goal";
  return (
    <article className="card overflow-hidden">
      <div className="grid h-36 place-items-center bg-forest-800 text-gold-300">
        <MilestoneIcon name={goal.category} className="h-12 w-12" strokeWidth={1.5} />
      </div>
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{label}</p>
        <h3 className="mt-1 text-lg font-semibold">{goal.title}</h3>
        <p className="text-sm text-charcoal-500">{goal.celebrant}</p>
        <div className="mt-5 flex items-end justify-between text-sm">
          <span className="font-semibold text-forest-900">{formatNaira(goal.raisedKobo)}</span>
          <span className="text-charcoal-500">of {formatNaira(goal.targetKobo)}</span>
        </div>
        <ProgressBar percent={pct} className="mt-2" />
        <div className="mt-3 flex justify-between text-xs text-charcoal-500">
          <span>{pct}% funded</span>
          <span>{goal.contributors} contributors</span>
        </div>
        <Link
          href={`/gift/${goal.slug}`}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-forest-800/20 text-sm font-semibold text-forest-800 hover:bg-forest-50"
        >
          View goal
        </Link>
      </div>
    </article>
  );
}
