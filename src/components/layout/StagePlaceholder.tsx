import { ButtonLink } from "@/components/ui/Button";

export function StagePlaceholder({ title, stage, children }: { title: string; stage: string; children?: React.ReactNode }) {
  return (
    <section className="container-page py-20">
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="eyebrow">Coming in {stage}</p>
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="mt-3 text-charcoal-500">
          This page is a labelled placeholder. It is not functional yet and nothing you enter here is saved.
        </p>
        {children}
        <div className="mt-6 flex justify-center">
          <ButtonLink href="/">Back to home</ButtonLink>
        </div>
      </div>
    </section>
  );
}
