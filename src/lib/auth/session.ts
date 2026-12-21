import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// The identity comes from Supabase Auth. The profile row in our own database
// (same id) holds app data such as role, suspension and KYC status.
export const getCurrentUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser(); // verified with Supabase, not just decoded from the cookie
  const authUser = data.user;
  if (!authUser?.email) return null;

  let profile = await db.user.findUnique({ where: { id: authUser.id } });
  if (!profile) {
    const meta = authUser.user_metadata ?? {};
    profile = await db.user.create({
      data: {
        id: authUser.id,
        email: authUser.email,
        fullName: String(meta.full_name ?? authUser.email.split("@")[0]).slice(0, 80),
        phoneNumber: meta.phone ? String(meta.phone) : null,
      },
    });
  } else if (profile.email !== authUser.email) {
    profile = await db.user.update({ where: { id: profile.id }, data: { email: authUser.email } });
  }
  if (profile.isSuspended) return null;

  return {
    id: profile.id,
    fullName: profile.fullName,
    email: profile.email,
    phoneNumber: profile.phoneNumber,
    profileImage: profile.profileImage,
    role: profile.role,
    kycStatus: profile.kycStatus,
    createdAt: profile.createdAt,
    emailVerifiedAt: authUser.email_confirmed_at ? new Date(authUser.email_confirmed_at) : null,
  };
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") notFound(); // role is read from our database, never from user-editable metadata
  return user;
}

export async function requireVerifiedUser(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.emailVerifiedAt) redirect("/dashboard?verify=1");
  return user;
}
