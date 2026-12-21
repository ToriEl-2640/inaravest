import Link from "next/link";
import { Bell, Menu } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logoutAction } from "@/app/actions/auth";

const publicLinks = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/#faq", label: "FAQ" },
];

export async function Header() {
  const user = await getCurrentUser();
  const unread = user ? await db.notification.count({ where: { userId: user.id, isRead: false } }) : 0;

  const links = user
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/goals/new", label: "New goal" },
        { href: "/notifications", label: unread ? `Notifications (${unread})` : "Notifications" },
        { href: "/profile", label: "Profile" },
        ...(user.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
      ]
    : publicLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-forest-900/5 bg-cream-100/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-charcoal-600 hover:text-forest-800">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link href="/notifications" aria-label={`Notifications, ${unread} unread`} className="relative grid h-11 w-11 place-items-center rounded-xl hover:bg-forest-50">
                <Bell className="h-5 w-5 text-forest-800" aria-hidden="true" />
                {unread > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-gold-500" />}
              </Link>
              <form action={logoutAction}>
                <button className="min-h-11 rounded-xl px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50">Log out</button>
              </form>
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost">Log in</ButtonLink>
              <ButtonLink href="/signup">Create a Goal</ButtonLink>
            </>
          )}
        </div>

        <details className="relative lg:hidden">
          <summary className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-xl border border-forest-900/10 bg-white" aria-label="Open menu">
            <Menu className="h-5 w-5 text-forest-800" aria-hidden="true" />
            {unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-gold-500" />}
          </summary>
          <div className="card absolute right-0 mt-2 w-64 space-y-1 p-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-forest-50">
                {l.label}
              </Link>
            ))}
            {user ? (
              <form action={logoutAction}>
                <button className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-forest-50">Log out</button>
              </form>
            ) : (
              <>
                <Link href="/login" className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-forest-50">Log in</Link>
                <ButtonLink href="/signup" className="w-full">Create a Goal</ButtonLink>
              </>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}
