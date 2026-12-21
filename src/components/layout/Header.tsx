import { Menu } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import Link from "next/link";

const links = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/#faq", label: "FAQ" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-forest-900/5 bg-cream-100/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-charcoal-600 hover:text-forest-800">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/login" variant="ghost">Log in</ButtonLink>
          <ButtonLink href="/signup">Create a Goal</ButtonLink>
        </div>

        {/* Mobile menu: native <details>, so it works without client JS */}
        <details className="relative md:hidden">
          <summary
            className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-xl border border-forest-900/10 bg-white"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5 text-forest-800" aria-hidden="true" />
          </summary>
          <div className="card absolute right-0 mt-2 w-60 space-y-1 p-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-forest-50">
                {l.label}
              </Link>
            ))}
            <Link href="/login" className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-forest-50">
              Log in
            </Link>
            <ButtonLink href="/signup" className="w-full">Create a Goal</ButtonLink>
          </div>
        </details>
      </div>
    </header>
  );
}
