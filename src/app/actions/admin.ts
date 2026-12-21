"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/session";

export async function setUserSuspendedAction(userId: string, suspended: boolean) {
  const admin = await requireAdmin();
  if (userId === admin.id) return; // cannot lock yourself out
  const target = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!target || target.role === "ADMIN") return;
  await db.user.update({ where: { id: userId }, data: { isSuspended: suspended } });
  await audit(suspended ? "USER_SUSPENDED" : "USER_UNSUSPENDED", "user", userId, { actorId: admin.id });
  revalidatePath("/admin");
}

export async function adminSetGoalStatusAction(goalId: string, status: "ACTIVE" | "CLOSED") {
  const admin = await requireAdmin();
  const goal = await db.goal.findUnique({ where: { id: goalId } });
  if (!goal) return;
  const next = status === "ACTIVE" && goal.amountRaised >= goal.targetAmount ? "COMPLETED" : status;
  await db.goal.update({ where: { id: goalId }, data: { status: next } });
  await audit(status === "CLOSED" ? "ADMIN_GOAL_CLOSED" : "ADMIN_GOAL_REOPENED", "goal", goalId, { actorId: admin.id });
  revalidatePath("/admin");
  revalidatePath(`/gift/${goal.publicSlug}`);
}
