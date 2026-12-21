import "server-only";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { createInAppNotification, dispatchExternal, type NotificationType } from "@/lib/notify";
import { formatNaira } from "@/lib/money";
import type { ProviderStatus } from "@/lib/payments";

const MILESTONES = [25, 50, 75];

type Outcome = { status: ProviderStatus; amountKobo: number; providerRef: string | null };

// The only place that changes goal totals. Idempotent: a transaction can leave
// PENDING exactly once, so replays and double clicks cannot double count.
export async function settleContribution(reference: string, outcome: Outcome) {
  const queued: { userId: string; type: NotificationType; title: string; message: string }[] = [];

  const result = await db.$transaction(async (tx) => {
    const txn = await tx.transaction.findUnique({
      where: { reference },
      include: { contribution: { include: { goal: true } } },
    });
    if (!txn) return { found: false as const };
    if (txn.status !== "PENDING") return { found: true as const, settled: false as const, status: txn.status };

    const { contribution } = txn;
    const goal = contribution.goal;

    let status = outcome.status;
    if (status === "SUCCESS" && BigInt(outcome.amountKobo) !== txn.amount) {
      status = "FAILED";
      await audit("PAYMENT_AMOUNT_MISMATCH", "transaction", txn.id, {
        client: tx,
        metadata: { expected: txn.amount.toString(), got: outcome.amountKobo },
      });
    }
    // Goals that stopped accepting payments while this one was pending.
    if (status === "SUCCESS" && goal.status !== "ACTIVE") status = "FAILED";

    const claimed = await tx.transaction.updateMany({
      where: { id: txn.id, status: "PENDING" },
      data: { status, providerRef: outcome.providerRef },
    });
    if (claimed.count !== 1) return { found: true as const, settled: false as const, status: txn.status };

    await tx.contribution.update({ where: { id: contribution.id }, data: { paymentStatus: status } });

    if (status === "SUCCESS") {
      const before = Number(goal.amountRaised);
      const updated = await tx.goal.update({
        where: { id: goal.id },
        data: { amountRaised: { increment: txn.amount }, contributorCount: { increment: 1 } },
      });
      const target = Number(updated.targetAmount);
      const after = Number(updated.amountRaised);
      const pct = (n: number) => Math.floor((n / target) * 100);

      const existing = await tx.investmentAllocation.findFirst({
        where: { goalId: goal.id, investmentType: goal.investmentCategory },
      });
      if (existing) {
        await tx.investmentAllocation.update({
          where: { id: existing.id },
          data: { allocatedAmount: { increment: txn.amount } },
        });
      } else {
        await tx.investmentAllocation.create({
          data: { goalId: goal.id, investmentType: goal.investmentCategory, allocatedAmount: txn.amount, allocationStatus: "SIMULATED" },
        });
      }

      const who = contribution.isAnonymous ? "Someone" : contribution.contributorName;
      queued.push({
        userId: goal.userId,
        type: "CONTRIBUTION_RECEIVED",
        title: "New contribution",
        message: `${who} contributed ${formatNaira(txn.amount)} to "${goal.title}".`,
      });
      for (const m of MILESTONES) {
        if (pct(before) < m && pct(after) >= m && after < target) {
          queued.push({
            userId: goal.userId,
            type: "MILESTONE_REACHED",
            title: `${m}% reached`,
            message: `"${goal.title}" is ${m}% funded.`,
          });
        }
      }
      if (after >= target) {
        await tx.goal.update({ where: { id: goal.id }, data: { status: "COMPLETED" } });
        queued.push({
          userId: goal.userId,
          type: "GOAL_COMPLETED",
          title: "Goal completed",
          message: `"${goal.title}" has reached its target of ${formatNaira(updated.targetAmount)}.`,
        });
      }
    } else {
      queued.push({
        userId: goal.userId,
        type: "PAYMENT_FAILED",
        title: status === "CANCELLED" ? "Payment cancelled" : "Payment failed",
        message: `A ${formatNaira(txn.amount)} contribution attempt to "${goal.title}" did not go through. It was not counted.`,
      });
    }

    for (const n of queued) await createInAppNotification(tx, n.userId, n);
    await audit("PAYMENT_SETTLED", "transaction", txn.id, { client: tx, metadata: { status, provider: txn.paymentProvider } });
    return { found: true as const, settled: true as const, status };
  });

  for (const n of queued) await dispatchExternal(n.userId, [n]);
  return result;
}
