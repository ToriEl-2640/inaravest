// Seeds an admin, a demo user and the three example goals shown on the landing page.
// Users are created in Supabase Auth (service role key), then mirrored in our database.
// Run: npm run db:seed   (needs .env with the Supabase keys, ADMIN_EMAIL and ADMIN_PASSWORD)
import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";
import { randomBytes } from "crypto";

const db = new PrismaClient();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
const demoPassword = process.env.DEMO_PASSWORD ?? randomBytes(9).toString("base64url") + "1a";

if (!url || !serviceKey || !adminEmail || !adminPassword) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  process.exit(1);
}
const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

async function ensureAuthUser(email: string, password: string, fullName: string) {
  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: fullName } });
  if (data?.user) return data.user.id;
  if (error && /already|registered|exists/i.test(error.message)) {
    for (let page = 1; page < 20; page++) {
      const { data: list } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
      const found = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
      if (found) return found.id;
      if (!list || list.users.length < 200) break;
    }
  }
  throw new Error(`Could not create or find auth user ${email}: ${error?.message}`);
}

const EXAMPLES = [
  { slug: "victoria-graduation-2027", title: "Victoria's Graduation Fund", category: "GRADUATION", inv: "HIGH_YIELD_SAVINGS", target: 500_000, raised: [50_000, 20_000, 10_000, 5_000, 5_000, 2_000, 83_000], desc: "I am graduating in 2027 and I want to start my career with a solid financial foundation. Your support will go towards my first savings." },
  { slug: "tobi-and-ada-wedding", title: "Tobi & Ada's First Home", category: "WEDDING", inv: "STOCKS_ETFS", target: 2_000_000, raised: [500_000, 250_000, 200_000, 150_000, 140_000], desc: "Instead of gifts, we are building towards the deposit on our first home. Thank you for celebrating with us." },
  { slug: "chidi-bakery-launch", title: "Chidi's Bakery Launch", category: "BUSINESS_LAUNCH", inv: "BUSINESS_CAPITAL", target: 1_000_000, raised: [100_000, 100_000, 50_000, 30_000, 30_000], desc: "After years of baking for friends, I am opening my own bakery. Help me buy my first oven." },
] as const;

async function main() {
  const adminId = await ensureAuthUser(adminEmail!, adminPassword!, "InaraVest Admin");
  await db.user.upsert({ where: { id: adminId }, update: { role: "ADMIN" }, create: { id: adminId, email: adminEmail!.toLowerCase(), fullName: "InaraVest Admin", role: "ADMIN" } });

  const demoEmail = "demo@inaravest.test";
  const demoId = await ensureAuthUser(demoEmail, demoPassword, "Demo User");
  await db.user.upsert({ where: { id: demoId }, update: {}, create: { id: demoId, email: demoEmail, fullName: "Demo User" } });

  for (const ex of EXAMPLES) {
    if (await db.goal.findUnique({ where: { publicSlug: ex.slug } })) continue;
    const sum = ex.raised.reduce((a, b) => a + b, 0);
    const goal = await db.goal.create({
      data: {
        userId: demoId, title: ex.title, category: ex.category, description: ex.desc, targetAmount: BigInt(ex.target * 100),
        amountRaised: BigInt(sum * 100), contributorCount: ex.raised.length, investmentCategory: ex.inv, publicSlug: ex.slug, status: "ACTIVE",
      },
    });
    const names = ["Aunty Ngozi", "Uncle Femi", "Bisi", "Emeka", "Funke", "Seyi", "Halima"];
    for (const [i, n] of ex.raised.entries()) {
      const reference = `IV-DEMO-${ex.slug.slice(0, 6).toUpperCase()}-${i}`;
      await db.contribution.create({
        data: {
          goalId: goal.id, contributorName: names[i % names.length], contributorEmail: `demo${i}@example.com`, amount: BigInt(n * 100),
          message: i % 2 === 0 ? "Congratulations! So proud of you." : null, isAnonymous: i === 3, transactionReference: reference, paymentStatus: "SUCCESS",
          transaction: { create: { reference, amount: BigInt(n * 100), status: "SUCCESS", paymentProvider: "simulated", isSimulated: true } },
        },
      });
    }
    await db.investmentAllocation.create({ data: { goalId: goal.id, investmentType: ex.inv, allocatedAmount: BigInt(sum * 100), allocationStatus: "SIMULATED" } });
  }
  console.log(`Seed complete.\n  Admin: ${adminEmail}\n  Demo user: ${demoEmail} / ${demoPassword}\n  (demo contributions are simulated, not real money)`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
