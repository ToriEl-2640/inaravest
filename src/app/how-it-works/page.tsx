import { ButtonLink } from "@/components/ui/Button";
import { HowItWorks } from "@/components/landing/Sections";

export const metadata = { title: "How it works" };

export default function Page() {
  return (
    <>
      <section className="container-page pt-16">
        <p className="eyebrow">How it works</p>
        <h1 className="max-w-2xl text-4xl font-semibold">From milestone to shareable goal in minutes</h1>
        <p className="mt-4 max-w-2xl text-charcoal-500">
          You choose the milestone and the target. Your friends and family choose how much to give. Every
          contribution is recorded and counted only after the payment is confirmed by the server.
        </p>
      </section>
      <HowItWorks />
      <section className="container-page py-16">
        <ButtonLink href="/signup">Create a Goal</ButtonLink>
      </section>
    </>
  );
}
