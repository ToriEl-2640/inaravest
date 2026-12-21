// Integration check for payment settlement. Needs a database (DATABASE_URL).
// Run: npm run verify:settlement      (creates and deletes its own test rows)
import { randomUUID } from "crypto";
import { db } from "@/lib/db";
import { settleContribution } from "@/lib/settlement";

let failures = 0;
function check(name: string, ok: boolean, detail?: unknown) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : ` -> ${JSON.stringify(detail)}`}`);
  if (!ok) failures++;
}

async function pending(goalId: string, naira: number, ref: string) {
  const amount = BigInt(naira * 100);
  await db.contribution.create({
    data: {
      goalId, contributorName: "Tester", contributorEmail: "t@example.com", amount, transactionReference: ref, paymentStatus: "PENDING",
      transaction: { create: { reference: ref, amount, status: "PENDING", paymentProvider: "simulated", isSimulated: true } },
    },
  });
}
const goalState = async (id: string) => db.goal.findUniqueOrThrow({ where: { id } });

async function main() {
  const tag = randomUUID().slice(0, 8);
  const user = await db.user.create({ data: { id: randomUUID(), email: `verify-${tag}@example.com`, fullName: "Verify User" } });
  const goal = await db.goal.create({
    data: { userId: user.id, title: "Verify goal", category: "CUSTOM", description: "x".repeat(30), targetAmount: BigInt(100_000 * 100), investmentCategory: "HIGH_YIELD_SAVINGS", publicSlug: `verify-${tag}`, status: "ACTIVE" },
  });
  try {
    await pending(goal.id, 30_000, `T-${tag}-1`);
    await pending(goal.id, 20_000, `T-${tag}-2`);
    await pending(goal.id, 5_000, `T-${tag}-3`);
    await pending(goal.id, 5_000, `T-${tag}-4`);

    let g = await goalState(goal.id);
    check("pending payments are not counted", g.amountRaised === 0n, g.amountRaised);

    await settleContribution(`T-${tag}-1`, { status: "SUCCESS", amountKobo: 30_000 * 100, providerRef: "p1" });
    g = await goalState(goal.id);
    check("success adds to amount raised", g.amountRaised === 3_000_000n && g.contributorCount === 1, g);

    const replay = await settleContribution(`T-${tag}-1`, { status: "SUCCESS", amountKobo: 30_000 * 100, providerRef: "p1" });
    g = await goalState(goal.id);
    check("replaying a settled payment does not double count", g.amountRaised === 3_000_000n && replay.found && !replay.settled, g);

    await Promise.all([
      settleContribution(`T-${tag}-2`, { status: "SUCCESS", amountKobo: 20_000 * 100, providerRef: "p2a" }),
      settleContribution(`T-${tag}-2`, { status: "SUCCESS", amountKobo: 20_000 * 100, providerRef: "p2b" }),
    ]);
    g = await goalState(goal.id);
    check("concurrent duplicate settlement counts once", g.amountRaised === 5_000_000n && g.contributorCount === 2, g);

    await settleContribution(`T-${tag}-3`, { status: "FAILED", amountKobo: 5_000 * 100, providerRef: null });
    await settleContribution(`T-${tag}-4`, { status: "CANCELLED", amountKobo: 5_000 * 100, providerRef: null });
    g = await goalState(goal.id);
    check("failed and cancelled payments are excluded", g.amountRaised === 5_000_000n, g.amountRaised);

    await pending(goal.id, 10_000, `T-${tag}-5`);
    await settleContribution(`T-${tag}-5`, { status: "SUCCESS", amountKobo: 1, providerRef: "p5" });
    const t5 = await db.transaction.findUniqueOrThrow({ where: { reference: `T-${tag}-5` } });
    g = await goalState(goal.id);
    check("amount mismatch is rejected as FAILED", t5.status === "FAILED" && g.amountRaised === 5_000_000n, { t5: t5.status, raised: g.amountRaised });

    await pending(goal.id, 50_000, `T-${tag}-6`);
    await settleContribution(`T-${tag}-6`, { status: "SUCCESS", amountKobo: 50_000 * 100, providerRef: "p6" });
    g = await goalState(goal.id);
    check("goal completes when target is reached", g.status === "COMPLETED" && g.amountRaised === 10_000_000n, g);

    await pending(goal.id, 1_000, `T-${tag}-7`);
    await db.goal.update({ where: { id: goal.id }, data: { status: "CLOSED" } });
    await settleContribution(`T-${tag}-7`, { status: "SUCCESS", amountKobo: 1_000 * 100, providerRef: "p7" });
    g = await goalState(goal.id);
    check("payment after goal closed is not counted", g.amountRaised === 10_000_000n, g.amountRaised);

    const notes = await db.notification.findMany({ where: { userId: user.id } });
    const types = notes.map((n) => n.type);
    check("owner notified of contributions", types.filter((t) => t === "CONTRIBUTION_RECEIVED").length === 3, types);
    check("milestone notifications created (25/50/75)", types.filter((t) => t === "MILESTONE_REACHED").length >= 2, types);
    check("completion notification created", types.includes("GOAL_COMPLETED"), types);
    check("payment failure notifications created", types.filter((t) => t === "PAYMENT_FAILED").length >= 3, types);

    const alloc = await db.investmentAllocation.findFirst({ where: { goalId: goal.id } });
    check("allocation is SIMULATED and sums successes", alloc?.allocationStatus === "SIMULATED" && alloc.allocatedAmount === 10_000_000n, alloc);
  } finally {
    await db.user.delete({ where: { id: user.id } }); // cascades to goals, contributions, transactions, notifications
    await db.$disconnect();
  }
  if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed");
}
main();
