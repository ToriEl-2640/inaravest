import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { serializeGoal } from "@/lib/queries";
import { formatNaira } from "@/lib/money";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, PageHeader, StatCard, TestModeNotice } from "@/components/ui/misc";
import { ManageGoalCard } from "@/components/goal/ManageGoalCard";
import { VerifyBanner } from "@/components/forms/VerifyBanner";

export const metadata = { title: "Dashboard" };

export default async function Page({ searchParams }: { searchParams: Promise<{ welcome?: string; verify?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();

  const [goalRows, recent] = await Promise.all([
    db.goal.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    db.contribution.findMany({
      where: { paymentStatus: "SUCCESS", goal: { userId: user.id } },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { goal: { select: { title: true } } },
    }),
  ]);
  const goals = goalRows.map(serializeGoal);
  const totalRaised = goals.reduce((a, g) => a + g.raisedKobo, 0);
  const totalContributors = goals.reduce((a, g) => a + g.contributors, 0);
  const active = goals.filter((g) => g.status === "ACTIVE").length;
  const completed = goals.filter((g) => g.status === "COMPLETED").length;

  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(" ")[0]}`} subtitle="Here is how your goals are doing.">
        <ButtonLink href="/goals/new"><Plus className="h-4 w-4" aria-hidden="true" /> Create a new goal</ButtonLink>
      </PageHeader>

      {!user.emailVerifiedAt && <VerifyBanner email={user.email} highlight={sp.verify === "1"} />}
      <TestModeNotice className="mb-6" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total raised" value={formatNaira(totalRaised)} />
        <StatCard label="Contributors" value={totalContributors} />
        <StatCard label="Active goals" value={active} />
        <StatCard label="Completed goals" value={completed} />
      </div>

      <h2 className="mb-4 mt-12 text-2xl font-semibold">Your goals</h2>
      {goals.length === 0 ? (
        <EmptyState title="No goals yet" text="Create your first milestone goal and get a link to share with friends and family." action={{ href: "/goals/new", label: "Create a goal" }} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => <ManageGoalCard key={g.id} goal={g} />)}
        </div>
      )}

      <h2 className="mb-4 mt-12 text-2xl font-semibold">Recent contributions</h2>
      {recent.length === 0 ? (
        <EmptyState title="No contributions yet" text="When someone contributes successfully, it will show up here." />
      ) : (
        <ul className="card divide-y divide-forest-900/5">
          {recent.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{c.isAnonymous ? "Anonymous" : c.contributorName} <span className="text-charcoal-400">to</span> {c.goal.title}</p>
                {c.message && <p className="truncate text-xs text-charcoal-500">&ldquo;{c.message}&rdquo;</p>}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-forest-800">{formatNaira(c.amount)}</p>
                <p className="text-xs text-charcoal-400">{c.createdAt.toLocaleDateString("en-NG")}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-sm"><Link href="/notifications" className="text-forest-700 underline">View all notifications</Link></p>
    </>
  );
}
