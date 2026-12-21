import { requireUser } from "@/lib/auth/session";

// Every page in this group requires a signed-in user. The check runs on the server.
// Auth state is per request, so these pages must never be prerendered.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <div className="container-page py-10">{children}</div>;
}
