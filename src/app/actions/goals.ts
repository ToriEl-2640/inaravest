"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requireUser, requireVerifiedUser } from "@/lib/auth/session";
import { saveImage } from "@/lib/images";
import { nairaToKobo } from "@/lib/money";
import { slugWithSuffix } from "@/lib/slug";
import { goalEditSchema, goalSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";
import { zodFieldErrors, type FormState } from "@/lib/actions-util";

export async function createGoalAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireVerifiedUser();
  if (!rateLimit(`goal:${user.id}`, 10, 60 * 60_000)) return { error: "You are creating goals too quickly. Try again later." };

  const parsed = goalSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues), error: "Please fix the highlighted fields." };
  const d = parsed.data;

  let coverImage: string | null = null;
  const file = fd.get("coverImage");
  if (file instanceof File && file.size > 0) {
    const saved = await saveImage(file, user.id);
    if ("error" in saved) return { fieldErrors: { coverImage: saved.error }, error: saved.error };
    coverImage = saved.url;
  }

  let goal;
  for (let attempt = 0; ; attempt++) {
    try {
      goal = await db.goal.create({
        data: {
          userId: user.id,
          title: d.title,
          category: d.category,
          description: d.description,
          targetAmount: BigInt(nairaToKobo(d.targetAmount)),
          investmentCategory: d.investmentCategory,
          coverImage,
          targetDate: d.targetDate,
          publicSlug: slugWithSuffix(d.title),
          status: "ACTIVE",
        },
      });
      break;
    } catch (e: unknown) {
      if ((e as { code?: string }).code === "P2002" && attempt < 4) continue; // slug collision
      throw e;
    }
  }
  await audit("GOAL_PUBLISHED", "goal", goal.id, { actorId: user.id, metadata: { slug: goal.publicSlug } });
  redirect(`/goals/${goal.id}?published=1`);
}

export async function updateGoalAction(goalId: string, _: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const goal = await db.goal.findFirst({ where: { id: goalId, userId: user.id } });
  if (!goal) return { error: "Goal not found." };

  const parsed = goalEditSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues) };
  const d = parsed.data;
  const newTarget = nairaToKobo(d.targetAmount);
  if (BigInt(newTarget) < goal.amountRaised) {
    return { fieldErrors: { targetAmount: "Target cannot be lower than the amount already raised." } };
  }

  let coverImage = goal.coverImage;
  const file = fd.get("coverImage");
  if (file instanceof File && file.size > 0) {
    const saved = await saveImage(file, user.id);
    if ("error" in saved) return { fieldErrors: { coverImage: saved.error } };
    coverImage = saved.url;
  }

  // Raising the target on a completed goal reopens it.
  const reopen = goal.status === "COMPLETED" && BigInt(newTarget) > goal.amountRaised;
  await db.goal.update({
    where: { id: goal.id },
    data: {
      title: d.title,
      description: d.description,
      targetAmount: BigInt(newTarget),
      investmentCategory: d.investmentCategory,
      targetDate: d.targetDate,
      coverImage,
      ...(reopen ? { status: "ACTIVE" } : {}),
    },
  });
  await audit("GOAL_UPDATED", "goal", goal.id, { actorId: user.id });
  revalidatePath(`/goals/${goal.id}`);
  revalidatePath(`/gift/${goal.publicSlug}`);
  return { message: "Changes saved." };
}

export async function setGoalStatusAction(goalId: string, status: "ACTIVE" | "CLOSED") {
  const user = await requireUser();
  const goal = await db.goal.findFirst({ where: { id: goalId, userId: user.id } });
  if (!goal) return;
  const reachedTarget = goal.amountRaised >= goal.targetAmount;
  const next = status === "ACTIVE" && reachedTarget ? "COMPLETED" : status;
  await db.goal.update({ where: { id: goal.id }, data: { status: next } });
  await audit(status === "CLOSED" ? "GOAL_CLOSED" : "GOAL_REOPENED", "goal", goal.id, { actorId: user.id });
  revalidatePath(`/goals/${goal.id}`);
  revalidatePath(`/gift/${goal.publicSlug}`);
  revalidatePath("/dashboard");
}
