import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { CheckoutForm } from "@/components/forms/CheckoutForm";
import { Alert } from "@/components/ui/form";

export const metadata = { title: "Contribute" };

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ amount?: string }> }) {
  const { slug } = await params;
  const { amount } = await searchParams;
  const goal = await db.goal.findUnique({ where: { publicSlug: slug }, select: { title: true, status: true } });
  if (!goal || goal.status === "DRAFT") notFound();
  const initial = Number(amount);
  return (
    <div className="container-page max-w-xl py-10">
      <Link href={`/gift/${slug}`} className="text-sm text-forest-700 underline">&larr; Back to goal</Link>
      <h1 className="mt-3 text-2xl font-semibold">Contribute to {goal.title}</h1>
      <div className="card mt-6 p-6">
        {goal.status === "ACTIVE" ? (
          <CheckoutForm slug={slug} goalTitle={goal.title} initialAmount={Number.isInteger(initial) && initial > 0 ? initial : undefined} />
        ) : (
          <Alert tone="info">This goal is not accepting contributions right now.</Alert>
        )}
      </div>
    </div>
  );
}
