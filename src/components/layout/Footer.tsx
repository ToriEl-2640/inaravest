import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { RISK_DISCLOSURE, SITE } from "@/lib/constants";

const cols = [
  {
    title: "Product",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/gift/victoria-graduation-2027", label: "Example goal" },
      { href: "/signup", label: "Create a goal" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/terms", label: "Terms and Conditions" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-forest-950 text-forest-100">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm text-forest-200">{SITE.tagline}</p>
            <p className="mt-4 text-sm text-forest-200">
              Contact:{" "}
              <a className="text-gold-300 underline" href={`mailto:${SITE.contactEmail}`}>
                {SITE.contactEmail}
              </a>
              <br />
              Lagos, Nigeria
            </p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h2 className="font-sans text-sm font-semibold text-white">{c.title}</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-forest-200 hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-forest-300">
          {RISK_DISCLOSURE}
        </p>
        <p className="mt-4 text-xs text-forest-300">© {new Date().getFullYear()} InaraVest. All rights reserved.</p>
      </div>
    </footer>
  );
}
