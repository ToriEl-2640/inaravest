export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// The anon key is designed to be public. Never put the service role key in NEXT_PUBLIC_ variables.
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);
