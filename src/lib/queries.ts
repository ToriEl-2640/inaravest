import "server-only";
import { db } from "@/lib/db";
import { percentComplete } from "@/lib/money";

type GoalRow = Awaited<ReturnType<typeof db.goal.findFirstOrThrow>>;

// BigInt cannot cross the server/client boundary, and the UI works in plain numbers.
export function serializeGoal(g: GoalRow) {
  const target = Number(g.targetAmount);
  const raised = Number(g.amountRaised);
  return {
    id: g.id,
    slug: g.publicSlug,
    title: g.title,
    category: g.category,
    description: g.description,
    investmentCategory: g.investmentCategory,
    coverImage: g.coverImage,
    targetDate: g.targetDate,
    status: g.status,
    createdAt: g.createdAt,
    targetKobo: target,
    raisedKobo: raised,
    remainingKobo: Math.max(0, target - raised),
    contributors: g.contributorCount,
    percent: percentComplete(raised, target),
  };
}
export type GoalView = ReturnType<typeof serializeGoal>;

export async function publicSupporters(goalId: string, take = 20) {
  const rows = await db.contribution.findMany({
    where: { goalId, paymentStatus: "SUCCESS" },
    orderBy: { createdAt: "desc" },
    take,
    select: { id: true, contributorName: true, isAnonymous: true, amount: true, message: true, createdAt: true },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.isAnonymous ? "Anonymous" : r.contributorName,
    amountKobo: Number(r.amount),
    message: r.message,
    createdAt: r.createdAt,
  }));
}
