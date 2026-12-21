export const SITE = {
  name: "InaraVest",
  tagline: "Celebrate milestones. Build lasting value.",
  contactEmail: "hello@inaravest.com",
  domain: "inaravest.com",
};

export type MilestoneKey =
  | "WEDDING"
  | "GRADUATION"
  | "BABY_ARRIVAL"
  | "BUSINESS_LAUNCH"
  | "HOUSEWARMING"
  | "BIRTHDAY"
  | "RETIREMENT"
  | "CUSTOM";

export const MILESTONES: { key: MilestoneKey; label: string; blurb: string }[] = [
  { key: "WEDDING", label: "Wedding", blurb: "Start married life on solid ground." },
  { key: "GRADUATION", label: "Graduation", blurb: "Fund the next chapter after school." },
  { key: "BABY_ARRIVAL", label: "Baby Arrival", blurb: "Begin a future fund for your little one." },
  { key: "BUSINESS_LAUNCH", label: "Business Launch", blurb: "Raise starter capital with your circle." },
  { key: "HOUSEWARMING", label: "Housewarming", blurb: "Gifts that help the new home grow." },
  { key: "BIRTHDAY", label: "Birthday", blurb: "Turn well wishes into lasting value." },
  { key: "RETIREMENT", label: "Retirement", blurb: "Celebrate a career with a nest egg." },
  { key: "CUSTOM", label: "Custom Goal", blurb: "Any milestone that matters to you." },
];

export type InvestmentKey =
  | "STOCKS_ETFS"
  | "HIGH_YIELD_SAVINGS"
  | "BUSINESS_CAPITAL"
  | "CRYPTOCURRENCY";

export const INVESTMENT_OPTIONS: {
  key: InvestmentKey;
  label: string;
  description: string;
  risk: "Lower" | "Medium" | "Higher" | "Very high";
}[] = [
  {
    key: "HIGH_YIELD_SAVINGS",
    label: "High-yield savings",
    description: "Money set aside in savings that aim to earn interest. Usually the steadiest option.",
    risk: "Lower",
  },
  {
    key: "STOCKS_ETFS",
    label: "Stocks and ETFs",
    description: "Small shares in companies or baskets of companies. Can grow over years, but prices move up and down.",
    risk: "Medium",
  },
  {
    key: "BUSINESS_CAPITAL",
    label: "Business capital",
    description: "Money put towards starting or growing a business. Returns depend on how the business performs.",
    risk: "Higher",
  },
  {
    key: "CRYPTOCURRENCY",
    label: "Cryptocurrency",
    description: "Digital assets such as Bitcoin. Prices can swing sharply in a short time.",
    risk: "Very high",
  },
];

export const QUICK_AMOUNTS_NGN = [2000, 5000, 10000, 20000, 50000];

export const RISK_DISCLOSURE =
  "Investment values can rise or fall, and you may get back less than was contributed. In this early version, allocation choices are preferences only. InaraVest does not hold customer funds or buy investments on your behalf. Future investing will run through licensed partners.";
