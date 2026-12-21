import Link from "next/link";
import { Gift, Link2, ShieldCheck, TrendingUp, Users, Eye, Smartphone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { MilestoneIcon } from "@/components/ui/MilestoneIcon";
import { GoalCard } from "@/components/goal/GoalCard";
import { HeroIllustration } from "./HeroIllustration";
import { INVESTMENT_OPTIONS, MILESTONES, RISK_DISCLOSURE } from "@/lib/constants";
import { EXAMPLE_GOALS, FAQS } from "@/lib/demo-data";

export function Hero() {
  return (
    <section className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
      <div>
        <p className="eyebrow">Celebrate milestones. Build lasting value.</p>
        <h1 className="text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">
          Turn Every Celebration Into Something That Lasts.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-charcoal-500">
          Create a financial goal for your special milestone and invite the people who matter to help you build
          towards it. Because the best gifts are the ones that keep giving.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/signup">Create a Goal</ButtonLink>
          <ButtonLink href="/how-it-works" variant="secondary">Explore How It Works</ButtonLink>
        </div>
      </div>
      <div className="flex justify-center lg:justify-end">
        <HeroIllustration />
      </div>
    </section>
  );
}

const steps = [
  { icon: Gift, title: "Create your goal", text: "Pick a milestone, set a target in naira and tell your story." },
  { icon: Link2, title: "Share your link", text: "Get a unique page to send on WhatsApp, Facebook, X or anywhere." },
  { icon: Users, title: "Friends contribute", text: "Supporters give any amount, with a kind message if they like." },
  { icon: TrendingUp, title: "Watch it grow", text: "Track progress and contributions from your dashboard." },
];

export function HowItWorks() {
  return (
    <section className="section bg-white">
      <div className="container-page">
        <p className="eyebrow">How it works</p>
        <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">Four simple steps from idea to goal reached</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-cream-100 p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest-800 text-gold-300">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-display text-2xl text-forest-200">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Milestones() {
  return (
    <section className="section">
      <div className="container-page">
        <p className="eyebrow">Milestones</p>
        <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">A goal for every big moment</h2>
        <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {MILESTONES.map((m) => (
            <li key={m.key} className="card p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest-50 text-forest-700">
                <MilestoneIcon name={m.key} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{m.label}</h3>
              <p className="mt-1 text-sm text-charcoal-500">{m.blurb}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Allocation() {
  return (
    <section className="section bg-forest-900 text-forest-100">
      <div className="container-page">
        <p className="eyebrow !text-gold-300">Financial allocation</p>
        <h2 className="max-w-2xl text-3xl font-semibold !text-white sm:text-4xl">Choose where you want your goal to grow</h2>
        <p className="mt-4 max-w-2xl text-forest-200">
          Pick the kind of financial home your gift is meant for. In this early version it is a preference and a
          simulated portfolio category. Nothing is purchased yet.
        </p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {INVESTMENT_OPTIONS.map((o) => (
            <li key={o.key} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-semibold !text-white">{o.label}</h3>
                <span className="shrink-0 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-medium text-gold-300">
                  Risk: {o.risk}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-forest-200">{o.description}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 rounded-xl border border-gold-500/30 bg-gold-500/10 p-4 text-sm text-gold-300">
          {RISK_DISCLOSURE}
        </p>
      </div>
    </section>
  );
}

const reasons = [
  { icon: Eye, title: "Gifts with meaning", text: "Invite people to take part in something lasting, not just buy another item." },
  { icon: ShieldCheck, title: "Built with safety first", text: "Server-verified payments, clear records and no custody of your funds." },
  { icon: Smartphone, title: "Made for your phone", text: "Fast, light pages that work well on mobile networks across Nigeria." },
  { icon: Users, title: "No sign-up for givers", text: "Supporters contribute in under a minute with just a name and email." },
];

export function WhyUs() {
  return (
    <section className="section">
      <div className="container-page">
        <p className="eyebrow">Why InaraVest</p>
        <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">Less asking. More celebrating.</h2>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {reasons.map((r) => (
            <li key={r.title} className="flex gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-forest-800 text-gold-300">
                <r.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-charcoal-500">{r.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ExampleGoals() {
  return (
    <section className="section bg-white">
      <div className="container-page">
        <p className="eyebrow">Examples</p>
        <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">See what a goal looks like</h2>
        <p className="mt-3 text-sm text-charcoal-500">Illustrative examples with made-up names and amounts.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {EXAMPLE_GOALS.map((g) => (
            <GoalCard key={g.slug} goal={g} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="section">
      <div className="container-page max-w-3xl">
        <p className="eyebrow">FAQ</p>
        <h2 className="text-3xl font-semibold sm:text-4xl">Questions, answered</h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="card group p-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-medium text-forest-900">
                {f.q}
                <span aria-hidden="true" className="text-xl text-gold-600 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-500">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="container-page pb-16 sm:pb-24">
      <div className="rounded-3xl bg-forest-800 px-6 py-12 text-center sm:px-12">
        <h2 className="text-3xl font-semibold !text-white sm:text-4xl">Ready to start your milestone?</h2>
        <p className="mx-auto mt-3 max-w-xl text-forest-200">It takes a few minutes to set up your goal and get a link to share.</p>
        <div className="mt-7 flex justify-center">
          <ButtonLink href="/signup" variant="gold">Create a Goal</ButtonLink>
        </div>
        <p className="mt-4 text-xs text-forest-300">
          Already have an account? <Link href="/login" className="underline">Log in</Link>
        </p>
      </div>
    </section>
  );
}
