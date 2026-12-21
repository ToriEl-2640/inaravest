"use server";

import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { nairaToKobo } from "@/lib/money";
import { contributionSchema } from "@/lib/validation";
import { getPaymentProvider, simulatedProvider, type ProviderStatus } from "@/lib/payments";
import { settleContribution } from "@/lib/settlement";
import { zodFieldErrors, type FormState } from "@/lib/actions-util";

// Public action: contributors do not need an account.
export async function createContributionAction(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`contrib:${ip}`, 10, 10 * 60_000)) return { error: "Too many attempts. Please wait a few minutes." };

  const parsed = contributionSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues), error: "Please check your details." };
  const d = parsed.data;

  const goal = await db.goal.findUnique({ where: { publicSlug: d.slug }, select: { id: true, status: true } });
  if (!goal) return { error: "This goal no longer exists." };
  if (goal.status !== "ACTIVE") return { error: "This goal is not accepting contributions right now." };

  const provider = getPaymentProvider();
  const reference = `IV-${randomBytes(9).toString("hex").toUpperCase()}`;
  const amount = BigInt(nairaToKobo(d.amount)); // the server alone decides the amount that is charged and counted

  await db.contribution.create({
    data: {
      goalId: goal.id,
      contributorName: d.name,
      contributorEmail: d.email,
      amount,
      message: d.message,
      isAnonymous: d.isAnonymous,
      transactionReference: reference,
      paymentStatus: "PENDING",
      transaction: {
        create: { reference, amount, status: "PENDING", paymentProvider: provider.name, isSimulated: provider.isSimulated },
      },
    },
  });
  await audit("CONTRIBUTION_INITIATED", "transaction", reference, { metadata: { goalId: goal.id } });

  const { redirectPath } = await provider.initialize({ reference, amountKobo: Number(amount), email: d.email });
  redirect(redirectPath);
}

// Test-mode only: the tester picks the outcome. The result still goes through
// provider.verify() and settleContribution(), the same path a real provider would use.
export async function simulatePaymentAction(reference: string, outcome: ProviderStatus) {
  if ((process.env.PAYMENT_PROVIDER ?? "simulated") !== "simulated") throw new Error("Simulation is disabled.");
  if (!["SUCCESS", "FAILED", "CANCELLED"].includes(outcome)) throw new Error("Bad outcome");

  const txn = await db.transaction.findUnique({ where: { reference }, select: { amount: true, status: true, isSimulated: true } });
  if (txn && txn.isSimulated && txn.status === "PENDING") {
    const verified = await simulatedProvider.verify({
      reference,
      expectedAmountKobo: Number(txn.amount),
      simulatedOutcome: outcome,
    });
    await settleContribution(reference, verified);
  }
  redirect(`/confirmation/${reference}`);
}
