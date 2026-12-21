import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Password is too long.")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Include at least one letter and one number.");

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^(\+?234|0)[789][01]\d{8}$/, "Enter a valid Nigerian phone number.")
  .or(z.literal(""));

export const signupSchema = z
  .object({
    fullName: text(80).min(2, "Enter your full name."),
    email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(160),
    phoneNumber: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    terms: z.literal("on", { message: "You must accept the terms to continue." }),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const profileSchema = z.object({
  fullName: text(80).min(2, "Enter your full name."),
  phoneNumber: phoneSchema,
});

export const MIN_TARGET_NGN = 5_000;
export const MAX_TARGET_NGN = 500_000_000;
export const MIN_CONTRIBUTION_NGN = 100;
export const MAX_CONTRIBUTION_NGN = 5_000_000;

const CATEGORIES = ["WEDDING", "GRADUATION", "BABY_ARRIVAL", "BUSINESS_LAUNCH", "HOUSEWARMING", "BIRTHDAY", "RETIREMENT", "CUSTOM"] as const;
const INVESTMENTS = ["STOCKS_ETFS", "HIGH_YIELD_SAVINGS", "BUSINESS_CAPITAL", "CRYPTOCURRENCY"] as const;

const optionalFutureDate = z
  .string()
  .trim()
  .optional()
  .transform((v, ctx) => {
    if (!v) return null;
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) {
      ctx.addIssue({ code: "custom", message: "Enter a valid date." });
      return z.NEVER;
    }
    if (d.getTime() < Date.now() - 86_400_000) {
      ctx.addIssue({ code: "custom", message: "Pick a date in the future." });
      return z.NEVER;
    }
    return d;
  });

export const goalSchema = z.object({
  category: z.enum(CATEGORIES, { message: "Choose a milestone." }),
  title: text(80).min(3, "Give your goal a title (at least 3 characters)."),
  description: text(1000).min(20, "Tell your story in at least 20 characters."),
  targetAmount: z.coerce
    .number({ message: "Enter a target amount." })
    .int("Use a whole number of naira.")
    .min(MIN_TARGET_NGN, `Minimum target is ₦${MIN_TARGET_NGN.toLocaleString("en-NG")}.`)
    .max(MAX_TARGET_NGN, "That target is too high."),
  investmentCategory: z.enum(INVESTMENTS, { message: "Choose a financial category." }),
  targetDate: optionalFutureDate,
});

export const goalEditSchema = goalSchema.omit({ category: true, investmentCategory: true }).extend({
  investmentCategory: z.enum(INVESTMENTS),
});

export const contributionSchema = z.object({
  slug: z.string().min(1),
  amount: z.coerce
    .number({ message: "Enter an amount." })
    .int("Use a whole number of naira.")
    .min(MIN_CONTRIBUTION_NGN, `Minimum contribution is ₦${MIN_CONTRIBUTION_NGN}.`)
    .max(MAX_CONTRIBUTION_NGN, `Maximum contribution is ₦${MAX_CONTRIBUTION_NGN.toLocaleString("en-NG")}.`),
  name: text(80).min(2, "Enter your name."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(160),
  message: text(300).optional().transform((v) => v || null),
  isAnonymous: z.string().optional().transform((v) => v === "on" || v === "true"),
});
