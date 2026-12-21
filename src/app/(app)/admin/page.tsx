import Link from "next/link";
import type { PaymentStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { formatNaira } from "@/lib/money";
import { adminSetGoalStatusAction, setUserSuspendedAction } from "@/app/actions/admin";
import { Badge, PageHeader, StatCard, StatusBadge } from "@/components/ui/misc";
import { cn } from "@/lib/cn";

export const metadata = { title: "Admin" };

const TABS = ["overview", "users", "goals", "transactions"] as const;
type Tab = (typeof TABS)[number];
const STATUSES = ["PENDING", "SUCCESS", "FAILED", "CANCELLED"] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; status?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const tab: Tab = (TABS as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as Tab) : "overview";
  const statusFilter = (STATUSES as readonly string[]).includes(sp.status ?? "") ? (sp.status as PaymentStatus) : undefined;

  const [users, published, successTxns, active, completed, raised] = await Promise.all([
    db.user.count(),
    db.goal.count({ where: { status: { not: "DRAFT" } } }),
    db.transaction.count({ where: { status: "SUCCESS" } }),
    db.goal.count({ where: { status: "ACTIVE" } }),
    db.goal.count({ where: { status: "COMPLETED" } }),
    db.transaction.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true } }),
  ]);

  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Platform overview and moderation." />
      <nav aria-label="Admin sections" className="mb-6 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <Link key={t} href={`/admin?tab=${t}`} className={cn("min-h-11 shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold capitalize", tab === t ? "bg-forest-800 text-white" : "bg-white text-forest-800 hover:bg-forest-50")}>{t}</Link>
        ))}
      </nav>

      {tab === "overview" && <Overview stats={{ users, published, successTxns, active, completed, total: Number(raised._sum.amount ?? 0) }} />}
      {tab === "users" && <Users />}
      {tab === "goals" && <Goals />}
      {tab === "transactions" && <Transactions status={statusFilter} />}
    </>
  );
}

async function Overview({ stats }: { stats: { users: number; published: number; successTxns: number; active: number; completed: number; total: number } }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Registered users" value={stats.users} />
        <StatCard label="Published goals" value={stats.published} />
        <StatCard label="Successful contributions" value={stats.successTxns} hint={`${formatNaira(stats.total)} total (includes simulated)`} />
        <StatCard label="Active goals" value={stats.active} />
        <StatCard label="Completed goals" value={stats.completed} />
      </div>
      <h2 className="mb-4 mt-10 text-xl font-semibold">Recent transactions</h2>
      <Transactions limit={8} />
    </>
  );
}

async function Users() {
  const rows = await db.user.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { _count: { select: { goals: true } } } });
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-charcoal-400"><tr><th className="p-3">Name</th><th>Email</th><th>Goals</th><th>Joined</th><th>Status</th><th className="pr-3 text-right">Action</th></tr></thead>
        <tbody className="divide-y divide-forest-900/5">
          {rows.map((u) => (
            <tr key={u.id}>
              <td className="p-3 font-medium">{u.fullName} {u.role === "ADMIN" && <Badge tone="gold">Admin</Badge>}</td>
              <td>{u.email}</td><td>{u._count.goals}</td><td className="whitespace-nowrap">{u.createdAt.toLocaleDateString("en-NG")}</td>
              <td>{u.isSuspended ? <Badge tone="red">Suspended</Badge> : <Badge tone="green">Active</Badge>}</td>
              <td className="pr-3 text-right">
                {u.role !== "ADMIN" && (
                  <form action={setUserSuspendedAction.bind(null, u.id, !u.isSuspended)}>
                    <button className="min-h-11 rounded-lg px-3 text-xs font-semibold text-forest-700 hover:bg-forest-50">{u.isSuspended ? "Unsuspend" : "Suspend"}</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Goals() {
  const rows = await db.goal.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { fullName: true } } } });
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-charcoal-400"><tr><th className="p-3">Goal</th><th>Owner</th><th>Raised / target</th><th>Status</th><th className="pr-3 text-right">Action</th></tr></thead>
        <tbody className="divide-y divide-forest-900/5">
          {rows.map((g) => (
            <tr key={g.id}>
              <td className="p-3"><Link href={`/gift/${g.publicSlug}`} className="font-medium underline">{g.title}</Link></td>
              <td>{g.user.fullName}</td>
              <td className="whitespace-nowrap">{formatNaira(g.amountRaised)} / {formatNaira(g.targetAmount)}</td>
              <td><StatusBadge status={g.status} /></td>
              <td className="pr-3 text-right">
                {g.status === "ACTIVE" && <form action={adminSetGoalStatusAction.bind(null, g.id, "CLOSED")}><button className="min-h-11 rounded-lg px-3 text-xs font-semibold text-red-700 hover:bg-red-50">Close</button></form>}
                {g.status === "CLOSED" && <form action={adminSetGoalStatusAction.bind(null, g.id, "ACTIVE")}><button className="min-h-11 rounded-lg px-3 text-xs font-semibold text-forest-700 hover:bg-forest-50">Reopen</button></form>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Transactions({ status, limit = 100 }: { status?: PaymentStatus; limit?: number }) {
  const rows = await db.transaction.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { contribution: { select: { contributorName: true, contributorEmail: true, goal: { select: { title: true } } } } },
  });
  return (
    <>
      {limit > 8 && (
        <div className="mb-3 flex flex-wrap gap-2 text-sm">
          <Link href="/admin?tab=transactions" className={cn("rounded-full px-3 py-1.5", !status ? "bg-forest-800 text-white" : "bg-white")}>All</Link>
          {STATUSES.map((s) => <Link key={s} href={`/admin?tab=transactions&status=${s}`} className={cn("rounded-full px-3 py-1.5", status === s ? "bg-forest-800 text-white" : "bg-white")}>{s}</Link>)}
        </div>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-charcoal-400"><tr><th className="p-3">Reference</th><th>Goal</th><th>Contributor</th><th>Amount</th><th>Status</th><th>Provider</th><th className="pr-3">Date</th></tr></thead>
          <tbody className="divide-y divide-forest-900/5">
            {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-charcoal-500">No transactions.</td></tr>}
            {rows.map((t) => (
              <tr key={t.id}>
                <td className="p-3 font-mono text-xs">{t.reference}</td>
                <td>{t.contribution.goal.title}</td>
                <td>{t.contribution.contributorName}<span className="block text-xs text-charcoal-400">{t.contribution.contributorEmail}</span></td>
                <td className="whitespace-nowrap font-medium">{formatNaira(t.amount)}</td>
                <td><StatusBadge status={t.status} /></td>
                <td>{t.paymentProvider}{t.isSimulated && <Badge tone="gold">test</Badge>}</td>
                <td className="whitespace-nowrap pr-3">{t.createdAt.toLocaleString("en-NG")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
