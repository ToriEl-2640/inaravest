import type { GoalCardData } from "@/components/goal/GoalCard";

// Illustrative examples for the landing page only. Not real users or real money.
export const EXAMPLE_GOALS: GoalCardData[] = [
  {
    slug: "victoria-graduation-2027",
    title: "Victoria's Graduation Fund",
    celebrant: "Victoria A.",
    category: "GRADUATION",
    targetKobo: 500_000_00,
    raisedKobo: 175_000_00,
    contributors: 18,
  },
  {
    slug: "tobi-and-ada-wedding",
    title: "Tobi & Ada's First Home",
    celebrant: "Tobi and Ada",
    category: "WEDDING",
    targetKobo: 2_000_000_00,
    raisedKobo: 1_240_000_00,
    contributors: 64,
  },
  {
    slug: "chidi-bakery-launch",
    title: "Chidi's Bakery Launch",
    celebrant: "Chidi O.",
    category: "BUSINESS_LAUNCH",
    targetKobo: 1_000_000_00,
    raisedKobo: 310_000_00,
    contributors: 27,
  },
];

export const FAQS = [
  {
    q: "Is InaraVest a bank or an investment firm?",
    a: "No. InaraVest is a goal and gifting platform. We do not hold customer funds or buy investments ourselves. Payments and any future investing will run through licensed Nigerian partners.",
  },
  {
    q: "Is my money being invested right now?",
    a: "Not yet. In this early version, the allocation you choose is a preference and a simulated portfolio category. No real investment has been purchased, and test payments are not real money.",
  },
  {
    q: "Do contributors need an account?",
    a: "No. Anyone with your link can contribute with just a name and email. They can also choose to give anonymously.",
  },
  {
    q: "Can the value of my goal go down?",
    a: "Once real investing is available, yes. Stocks, ETFs, business capital and cryptocurrency can lose value, and savings products carry provider risk. You may get back less than was contributed.",
  },
  {
    q: "Are there any fees?",
    a: "Fees will be shown clearly before any payment, including payment provider charges and any partner fees. During the test phase, no real charges apply.",
  },
  {
    q: "How do I share my goal?",
    a: "When you publish, you get a unique link such as inaravest.com/gift/victoria-graduation-2027. Share it on WhatsApp, Facebook, X or anywhere else.",
  },
];
