import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { safeNext } from "@/lib/actions-util";
import { appUrl } from "@/lib/mail";

// Landing point for Supabase email links (signup confirmation, password recovery).
// Supports the token_hash flow (works across devices) and the PKCE code flow.
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const next = safeNext(sp.get("next"));
  const base = process.env.NEXT_PUBLIC_APP_URL ? appUrl() : request.nextUrl.origin;
  if (!isSupabaseConfigured()) return NextResponse.redirect(`${base}/login?error=link`);

  const supabase = await createClient();
  const tokenHash = sp.get("token_hash");
  const type = sp.get("type") as EmailOtpType | null;
  const code = sp.get("code");

  let failed = true;
  if (tokenHash && type) {
    failed = !!(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  } else if (code) {
    failed = !!(await supabase.auth.exchangeCodeForSession(code)).error;
  }
  return NextResponse.redirect(`${base}${failed ? "/login?error=link" : next}`);
}
