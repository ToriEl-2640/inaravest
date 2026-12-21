import { Allocation, ExampleGoals, Faq, FinalCta, Hero, HowItWorks, Milestones, WhyUs } from "@/components/landing/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Milestones />
      <Allocation />
      <WhyUs />
      <ExampleGoals />
      <Faq />
      <FinalCta />
    </>
  );
}
