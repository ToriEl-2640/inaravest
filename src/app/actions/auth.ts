"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { appUrl } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { loginSchema, passwordSchema, signupSchema } from "@/lib/validation";
import { safeNext, zodFieldErrors, type FormState } from "@/lib/actions-util";

const NOT_CONFIGURED: FormState = { error: "Authentication is not configured on this server yet." };
const str = (fd: FormData, k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string) : "");

export async function signupAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;
  const ip = await clientIp();
  if (!rateLimit(`signup:${ip}`, 5, 60 * 60_000)) return { error: "Too many attempts. Please try again later." };

  const parsed = signupSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues) };
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      data: { full_name: d.fullName, phone: d.phoneNumber || null },
      emailRedirectTo: `${appUrl()}/auth/callback?next=/dashboard`,
    },
  });
  if (error) {
    if (/password/i.test(error.message)) return { fieldErrors: { password: error.message } };
    if (error.status === 429) return { error: "Too many emails requested. Please wait a few minutes." };
    return { error: "We could not create your account. Please try again." };
  }
  if (data.user) await audit("USER_REGISTERED", "user", data.user.id).catch(() => {});

  // With email confirmation on (recommended), there is no session until the link is clicked.
  if (data.session) redirect("/dashboard?welcome=1");
  return { message: `Almost there. We sent a verification link to ${d.email}. Open it to activate your account, then log in.` };
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;
  const ip = await clientIp();
  const parsed = loginSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues) };
  const { email, password } = parsed.data;

  if (!rateLimit(`login:${ip}:${email}`, 5, 10 * 60_000) || !rateLimit(`login-ip:${ip}`, 30, 10 * 60_000)) {
    return { error: "Too many attempts. Please wait a few minutes and try again." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error && /confirm/i.test(error.message)) {
      return { error: "Please verify your email first. Check your inbox for the link we sent." };
    }
    await audit("LOGIN_FAILED", "user", "unknown", { metadata: { email } }).catch(() => {});
    return { error: "Incorrect email or password." };
  }

  const profile = await db.user.findUnique({ where: { id: data.user.id }, select: { isSuspended: true } });
  if (profile?.isSuspended) {
    await supabase.auth.signOut();
    return { error: "This account is suspended. Contact support." };
  }
  await audit("LOGIN", "user", data.user.id, { actorId: profile ? data.user.id : null }).catch(() => {});
  redirect(safeNext(fd.get("next")));
}

export async function logoutAction() {
  const user = await getCurrentUser();
  if (isSupabaseConfigured()) await (await createClient()).auth.signOut();
  if (user) await audit("LOGOUT", "user", user.id, { actorId: user.id });
  redirect("/");
}

export async function forgotPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;
  const ip = await clientIp();
  const email = str(fd, "email").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { fieldErrors: { email: "Enter a valid email address." } };
  if (!rateLimit(`forgot:${ip}`, 5, 60 * 60_000) || !rateLimit(`forgot:${email}`, 3, 60 * 60_000)) {
    return { error: "Too many requests. Please try again later." };
  }
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${appUrl()}/auth/callback?next=/reset-password` });
  // Same response whether or not the account exists.
  return { message: "If an account exists for that email, a reset link has been sent." };
}

export async function resetPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;
  const password = str(fd, "password");
  const parsedPw = passwordSchema.safeParse(password);
  if (!parsedPw.success) return { fieldErrors: { password: parsedPw.error.issues[0].message } };
  if (password !== str(fd, "confirmPassword")) return { fieldErrors: { confirmPassword: "Passwords do not match." } };

  const supabase = await createClient();
  const { data: sess } = await supabase.auth.getUser();
  if (!sess.user) return { error: "This reset link is invalid or has expired. Request a new one." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  await audit("PASSWORD_RESET", "user", sess.user.id, { actorId: sess.user.id }).catch(() => {});
  await supabase.auth.signOut({ scope: "global" }); // sign out everywhere, then log in fresh
  redirect("/login?reset=1");
}

export async function resendVerificationAction(_: FormState): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.emailVerifiedAt) return { message: "Your email is already verified." };
  if (!rateLimit(`resend:${user.id}`, 3, 60 * 60_000)) return { error: "Please wait before requesting another email." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: user.email,
    options: { emailRedirectTo: `${appUrl()}/auth/callback?next=/dashboard` },
  });
  if (error) return { error: "Could not send the email. Please try again shortly." };
  return { message: `Verification email sent to ${user.email}.` };
}
