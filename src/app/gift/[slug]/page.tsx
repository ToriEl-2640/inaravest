import { StagePlaceholder } from "@/components/layout/StagePlaceholder";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <StagePlaceholder title="Public goal page" stage="Stage 3: Goals and public pages">
      <p className="mt-3 text-sm text-charcoal-500">
        Requested goal: <code className="rounded bg-forest-50 px-1.5 py-0.5">{slug}</code>
      </p>
    </StagePlaceholder>
  );
}
