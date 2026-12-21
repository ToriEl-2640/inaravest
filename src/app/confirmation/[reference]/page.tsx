import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { db } from "@/lib/db";
import { formatNaira } from "@/lib/money";
import { appUrl } from "@/lib/mail";
import { ShareButtons } from "@/components/goal/ShareButtons";
import { TestModeNotice } from "@/components/ui/misc";

export const metadata = { title: "Payment confirmation" };

export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const txn = await db.transaction.findUnique({
    where: { reference },
    include: { contribution: { include: { goal: { select: { title: true, publicSlug: true } } } } },
  });
  if (!txn) notFound();
  if (txn.status === "PENDING") redirect(txn.isSimulated ? `/pay/${reference}` : "/");

  const ok = txn.status === "SUCCESS";
  const c = txn.contribution;
  const url = `${appUrl()}/gift/${c.goal.publicSlug}`;
  return (
    <div className="container-page max-w-lg py-12">
      <div className="card p-6 text-center sm:p-8">
        {ok ? <CheckCircle2 className="mx-auto h-14 w-14 text-forest-600" aria-hidden="true" /> : <XCircle className="mx-auto h-14 w-14 text-red-500" aria-hidden="true" />}
        <h1 className="mt-4 text-2xl font-semibold">{ok ? "Thank you for contributing" : txn.status === "CANCELLED" ? "Payment cancelled" : "Payment failed"}</h1>
        <p className="mt-2 text-charcoal-500">
          {ok ? `Your ${txn.isSimulated ? "simulated " : ""}contribution to "${c.goal.title}" was recorded.` : "Nothing was charged and nothing was added to the goal."}
        </p>
        {txn.isSimulated && <TestModeNotice className="mt-4 text-left" />}

        <dl className="mt-6 grid grid-cols-2 gap-y-2 text-left text-sm">
          <dt className="text-charcoal-500">Reference</dt><dd className="break-all text-right font-mono text-xs">{txn.reference}</dd>
          <dt className="text-charcoal-500">Amount</dt><dd className="text-right font-medium">{formatNaira(txn.amount)}</dd>
          <dt className="text-charcoal-500">Status</dt><dd className="text-right">{txn.status}</dd>
          <dt className="text-charcoal-500">Provider</dt><dd className="text-right">{txn.paymentProvider}{txn.isSimulated && " (test)"}</dd>
          <dt className="text-charcoal-500">Date</dt><dd className="text-right">{txn.updatedAt.toLocaleString("en-NG")}</dd>
        </dl>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {!ok && <Link href={`/gift/${c.goal.publicSlug}/contribute`} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-forest-800 px-5 text-sm font-semibold text-white hover:bg-forest-700">Try again</Link>}
          <Link href={`/gift/${c.goal.publicSlug}`} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-forest-800/20 px-5 text-sm font-semibold text-forest-800 hover:bg-forest-50">Back to goal</Link>
        </div>
        {ok && <div className="mt-6"><p className="mb-2 text-sm font-medium">Help spread the word</p><div className="flex justify-center"><ShareButtons url={url} title={c.goal.title} /></div></div>}
      </div>
    </div>
  );
}
