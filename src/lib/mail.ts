// Auth emails (verification, password reset) are sent by Supabase Auth.
export const appUrl = () => (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
