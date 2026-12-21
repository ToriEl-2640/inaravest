import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { formatNaira } from "@/lib/money";
import { simulatePaymentAction } from "@/app/actions/contributions";
import { TestModeNotice } from "@/components/ui/misc";

export const metadata = { title: "Simulated payment" };

export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const txn = await db.transaction.findUnique({ where: { reference }, include: { contribution: { include: { goal: { select: { title: true } } } } } });
  if (!txn || !txn.isSimulated) notFound();
  if (txn.status !== "PENDING") redirect(`/confirmation/${reference}`);

  return (
    <div className="container-page max-w-md py-12">
      <div className="card p-6">
        <p className="inline-block rounded-full bg-gold-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-950">Simulated payment</p>
        <h1 className="mt-3 text-2xl font-semibold">Test checkout</h1>
        <p className="mt-1 text-sm text-charcoal-500">This stands in for a payment provider such as Paystack. No real money moves.</p>
        <dl className="mt-5 grid grid-cols-2 gap-y-2 text-sm">
          <dt className="text-charcoal-500">Goal</dt><dd className="text-right">{txn.contribution.goal.title}</dd>
          <dt className="text-charcoal-500">Amount</dt><dd className="text-right text-lg font-semibold">{formatNaira(txn.amount)}</dd>
          <dt className="text-charcoal-500">Reference</dt><dd className="break-all text-right font-mono text-xs">{reference}</dd>
        </dl>
        <p className="mt-6 text-sm font-medium">Choose what should happen:</p>
        <div className="mt-3 space-y-2">
          <form action={simulatePaymentAction.bind(null, reference, "SUCCESS")}>
            <button className="min-h-12 w-full rounded-xl bg-forest-800 text-sm font-semibold text-white hover:bg-forest-700">Simulate successful payment</button>
          </form>
          <form action={simulatePaymentAction.bind(null, reference, "FAILED")}>
            <button className="min-h-12 w-full rounded-xl border border-forest-800/20 bg-white text-sm font-semibold text-forest-800 hover:bg-forest-50">Simulate failed payment</button>
          </form>
          <form action={simulatePaymentAction.bind(null, reference, "CANCELLED")}>
            <button className="min-h-12 w-full rounded-xl text-sm font-semibold text-charcoal-600 hover:bg-forest-50">Cancel</button>
          </form>
        </div>
        <TestModeNotice className="mt-6" />
      </div>
    </div>
  );
}
