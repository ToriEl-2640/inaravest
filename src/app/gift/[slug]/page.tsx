import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { publicSupporters, serializeGoal } from "@/lib/queries";
import { formatNaira } from "@/lib/money";
import { INVESTMENT_OPTIONS, MILESTONES, QUICK_AMOUNTS_NGN, RISK_DISCLOSURE, type MilestoneKey } from "@/lib/constants";
import { appUrl } from "@/lib/mail";
import { CoverImage } from "@/components/goal/CoverImage";
import { ShareButtons } from "@/components/goal/ShareButtons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusBadge, TestModeNotice } from "@/components/ui/misc";

async function load(slug: string) {
  return db.goal.findUnique({ where: { publicSlug: slug }, include: { user: { select: { fullName: true } } } });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const row = await load((await params).slug);
  if (!row) return { title: "Goal not found" };
  return {
    title: row.title,
    description: row.description.slice(0, 160),
    openGraph: { title: row.title, description: row.description.slice(0, 160), images: row.coverImage ? [`${appUrl()}${row.coverImage}`] : [] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = await load(slug);
  if (!row || row.status === "DRAFT") notFound();
  const goal = serializeGoal(row);
  const supporters = await publicSupporters(row.id);
  const url = `${appUrl()}/gift/${goal.slug}`;
  const label = MILESTONES.find((m) => m.key === goal.category)?.label;
  const inv = INVESTMENT_OPTIONS.find((o) => o.key === goal.investmentCategory);
  const open = goal.status === "ACTIVE";

  return (
    <div className="container-page max-w-5xl py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <div className="card overflow-hidden">
            <CoverImage src={goal.coverImage} category={goal.category as MilestoneKey} className="h-56 sm:h-72" />
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{label}</p>
              <h1 className="mt-1 text-3xl font-semibold">{goal.title}</h1>
              <p className="mt-1 text-sm text-charcoal-500">A goal by {row.user.fullName}</p>
              <p className="mt-5 whitespace-pre-wrap leading-relaxed text-charcoal-600">{goal.description}</p>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-semibold">Words of support</h2>
            {supporters.length === 0 ? (
              <p className="mt-3 text-sm text-charcoal-500">No contributions yet. Be the first to give.</p>
            ) : (
              <ul className="mt-4 divide-y divide-forest-900/5">
                {supporters.map((s) => (
                  <li key={s.id} className="py-3">
                    <p className="text-sm"><strong>{s.name}</strong> gave {formatNaira(s.amountKobo)}</p>
                    {s.message && <p className="mt-0.5 text-sm text-charcoal-600">&ldquo;{s.message}&rdquo;</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-6 text-sm text-charcoal-600">
            <h2 className="text-xl font-semibold text-forest-900">Where this is meant to grow</h2>
            <p className="mt-2"><strong>{inv?.label}</strong> (risk: {inv?.risk}). {inv?.description}</p>
            <p className="mt-3 text-xs text-charcoal-500">{RISK_DISCLOSURE}</p>
          </div>
        </div>

        <aside className="order-first lg:order-none lg:col-span-2">
          <div className="card sticky top-24 p-6">
            <div className="flex items-center justify-between"><span className="text-sm text-charcoal-500">Progress</span><StatusBadge status={goal.status} /></div>
            <p className="mt-2 font-display text-3xl font-semibold text-forest-900">{formatNaira(goal.raisedKobo)}</p>
            <p className="text-sm text-charcoal-500">raised of {formatNaira(goal.targetKobo)}</p>
            <ProgressBar percent={goal.percent} className="mt-4" />
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div><dt className="text-charcoal-500">Complete</dt><dd className="text-base font-semibold">{goal.percent}%</dd></div>
              <div><dt className="text-charcoal-500">Remaining</dt><dd className="text-base font-semibold">{formatNaira(goal.remainingKobo)}</dd></div>
              <div><dt className="text-charcoal-500">Contributors</dt><dd className="text-base font-semibold">{goal.contributors}</dd></div>
            </dl>

            {open ? (
              <div className="mt-6">
                <p className="mb-2 text-sm font-medium">Choose an amount</p>
                <div className="grid grid-cols-3 gap-2">
                  {QUICK_AMOUNTS_NGN.map((n) => (
                    <Link key={n} href={`/gift/${goal.slug}/contribute?amount=${n}`} className="grid min-h-11 place-items-center rounded-xl border border-forest-900/15 text-sm font-semibold hover:bg-forest-50">{formatNaira(n * 100)}</Link>
                  ))}
                  <Link href={`/gift/${goal.slug}/contribute`} className="grid min-h-11 place-items-center rounded-xl border border-forest-900/15 text-sm font-semibold hover:bg-forest-50">Other</Link>
                </div>
                <Link href={`/gift/${goal.slug}/contribute`} className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-gold-500 text-sm font-semibold text-forest-950 hover:bg-gold-400">Contribute</Link>
              </div>
            ) : (
              <p className="mt-6 rounded-xl bg-forest-50 p-4 text-sm text-forest-800">
                {goal.status === "COMPLETED" ? "This goal has reached its target. Thank you to everyone who contributed." : "This goal is no longer accepting contributions."}
              </p>
            )}

            <div className="mt-6"><p className="mb-2 text-sm font-medium">Share this goal</p><ShareButtons url={url} title={goal.title} /></div>
            <TestModeNotice className="mt-6" />
          </div>
        </aside>
      </div>
    </div>
  );
}
