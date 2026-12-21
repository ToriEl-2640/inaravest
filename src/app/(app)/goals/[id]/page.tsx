import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { serializeGoal } from "@/lib/queries";
import { formatNaira } from "@/lib/money";
import { INVESTMENT_OPTIONS, MILESTONES, RISK_DISCLOSURE, type MilestoneKey } from "@/lib/constants";
import { appUrl } from "@/lib/mail";
import { setGoalStatusAction } from "@/app/actions/goals";
import { CoverImage } from "@/components/goal/CoverImage";
import { ShareButtons } from "@/components/goal/ShareButtons";
import { GoalEditForm } from "@/components/forms/GoalEditForm";
import { Alert } from "@/components/ui/form";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState, StatCard, StatusBadge, TestModeNotice } from "@/components/ui/misc";

export const metadata = { title: "Manage goal" };

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ published?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser();
  const row = await db.goal.findFirst({ where: { id, userId: user.id } });
  if (!row) notFound();
  const goal = serializeGoal(row);

  const [contributions, allocation] = await Promise.all([
    db.contribution.findMany({ where: { goalId: id }, orderBy: { createdAt: "desc" }, take: 50 }),
    db.investmentAllocation.findFirst({ where: { goalId: id } }),
  ]);
  const url = `${appUrl()}/gift/${goal.slug}`;
  const label = MILESTONES.find((m) => m.key === goal.category)?.label;
  const inv = INVESTMENT_OPTIONS.find((o) => o.key === goal.investmentCategory);

  return (
    <>
      <Link href="/dashboard" className="text-sm text-forest-700 underline">&larr; Dashboard</Link>
      {sp.published && (
        <div className="mt-4">
          <Alert tone="success">Your goal is live. Share the link below with friends and family.</Alert>
        </div>
      )}
      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card overflow-hidden">
            <CoverImage src={goal.coverImage} category={goal.category as MilestoneKey} className="h-48" />
            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{label}</p>
                <StatusBadge status={goal.status} />
              </div>
              <h1 className="mt-1 text-2xl font-semibold">{goal.title}</h1>
              <ProgressBar percent={goal.percent} className="mt-5" />
              <p className="mt-2 text-sm text-charcoal-500">{goal.percent}% of {formatNaira(goal.targetKobo)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Raised" value={formatNaira(goal.raisedKobo)} />
            <StatCard label="Remaining" value={formatNaira(goal.remainingKobo)} />
            <StatCard label="Progress" value={`${goal.percent}%`} />
            <StatCard label="Contributors" value={goal.contributors} />
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-semibold">Share your goal</h2>
            <p className="mt-2 break-all rounded-xl bg-forest-50 p-3 text-sm">{url}</p>
            <div className="mt-4"><ShareButtons url={url} title={goal.title} /></div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link href={`/gift/${goal.slug}`} className="text-forest-700 underline">Open public page</Link>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-semibold">Contributions</h2>
            <TestModeNotice className="mt-3" />
            {contributions.length === 0 ? (
              <div className="mt-4"><EmptyState title="No contributions yet" text="Share your link to get started." /></div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-charcoal-400">
                    <tr><th className="py-2 pr-4">Date</th><th className="pr-4">From</th><th className="pr-4">Amount</th><th className="pr-4">Status</th><th>Reference</th></tr>
                  </thead>
                  <tbody className="divide-y divide-forest-900/5">
                    {contributions.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 pr-4 whitespace-nowrap">{c.createdAt.toLocaleDateString("en-NG")}</td>
                        <td className="pr-4">{c.contributorName}{c.isAnonymous && <span className="text-charcoal-400"> (shown as anonymous)</span>}{c.message && <span className="block text-xs text-charcoal-500">&ldquo;{c.message}&rdquo;</span>}</td>
                        <td className="pr-4 whitespace-nowrap font-medium">{formatNaira(c.amount)}</td>
                        <td className="pr-4"><StatusBadge status={c.paymentStatus} /></td>
                        <td className="font-mono text-xs">{c.transactionReference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-charcoal-400">Only successful payments count towards the amount raised.</p>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="text-xl font-semibold">Allocation</h2>
            <p className="mt-2 text-sm">{inv?.label} <span className="text-charcoal-400">(risk: {inv?.risk})</span></p>
            <p className="mt-2 text-sm text-charcoal-500">
              Simulated allocation: {formatNaira(allocation?.allocatedAmount ?? 0)}. This is a preference only. No investment has been purchased.
            </p>
            <p className="mt-3 text-xs text-charcoal-500">{RISK_DISCLOSURE}</p>
          </div>

          <div className="card p-6">
            <h2 className="mb-4 text-xl font-semibold">Edit goal</h2>
            <GoalEditForm
              goal={{
                id: goal.id,
                title: goal.title,
                description: goal.description,
                targetNaira: goal.targetKobo / 100,
                investmentCategory: goal.investmentCategory,
                targetDate: goal.targetDate ? goal.targetDate.toISOString().slice(0, 10) : "",
              }}
            />
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-semibold">Goal status</h2>
            {goal.status === "CLOSED" ? (
              <form action={setGoalStatusAction.bind(null, goal.id, "ACTIVE")} className="mt-3">
                <p className="mb-3 text-sm text-charcoal-500">This goal is closed and not accepting contributions.</p>
                <button className="min-h-11 rounded-xl bg-forest-800 px-5 text-sm font-semibold text-white hover:bg-forest-700">Reopen goal</button>
              </form>
            ) : goal.status === "ACTIVE" ? (
              <form action={setGoalStatusAction.bind(null, goal.id, "CLOSED")} className="mt-3">
                <p className="mb-3 text-sm text-charcoal-500">Closing stops new contributions. You can reopen it later.</p>
                <button className="min-h-11 rounded-xl border border-red-300 px-5 text-sm font-semibold text-red-700 hover:bg-red-50">Close goal</button>
              </form>
            ) : (
              <p className="mt-3 text-sm text-charcoal-500">Target reached. Raise the target in the form above to reopen contributions.</p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
