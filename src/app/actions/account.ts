"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/session";
import { saveImage } from "@/lib/images";
import { profileSchema } from "@/lib/validation";
import { zodFieldErrors, type FormState } from "@/lib/actions-util";

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues) };

  let profileImage = user.profileImage;
  const file = fd.get("profileImage");
  if (file instanceof File && file.size > 0) {
    const saved = await saveImage(file, user.id);
    if ("error" in saved) return { fieldErrors: { profileImage: saved.error } };
    profileImage = saved.url;
  }
  await db.user.update({
    where: { id: user.id },
    data: { fullName: parsed.data.fullName, phoneNumber: parsed.data.phoneNumber || null, profileImage },
  });
  await audit("PROFILE_UPDATED", "user", user.id, { actorId: user.id });
  revalidatePath("/profile");
  return { message: "Profile updated." };
}

export async function markNotificationReadAction(id: string) {
  const user = await requireUser();
  await db.notification.updateMany({ where: { id, userId: user.id }, data: { isRead: true } });
  revalidatePath("/notifications");
}

export async function markAllNotificationsReadAction() {
  const user = await requireUser();
  await db.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } });
  revalidatePath("/notifications");
}
