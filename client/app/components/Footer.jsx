import Link from "next/link";
import { Milk } from "lucide-react";

const footerLinks = [
  { label: "Features", href: "#features" },
  { label: "Benefits", href: "#benefits" },
  { label: "Packages", href: "#pricing" },
  { label: "Sign in", href: "/auth/login" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#e3ded6] bg-[#12251e] text-white">
      <div className="container mx-auto grid gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[#70d4b1]"><Milk size={21} /></span>
            <span className="text-xl font-bold">Dairy<span className="text-[#70d4b1]">Day</span></span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">A clearer way to manage livestock, milk production, farm finances, and your team.</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/45">Explore</h2>
          <nav className="mt-4 flex flex-col items-start gap-3">{footerLinks.map((link) => link.href.startsWith("#") ? <a key={link.label} href={`/${link.href}`} className="text-sm text-white/75 transition hover:text-white">{link.label}</a> : <Link key={link.label} href={link.href} className="text-sm text-white/75 transition hover:text-white">{link.label}</Link>)}</nav>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/45">Contact</h2>
          <p className="mt-4 text-sm leading-6 text-white/75">Questions about DairyDay?</p>
          <a href="mailto:hello@dairyday.com" className="mt-1 inline-block text-sm font-semibold text-[#70d4b1] hover:text-white">hello@dairyday.com</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container mx-auto flex flex-col gap-2 px-5 py-4 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span>© {new Date().getFullYear()} DairyDay. All rights reserved.</span>
          <span>Made for better-run dairy farms.</span>
        </div>
      </div>
    </footer>
  );
}
