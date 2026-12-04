import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Milk } from "lucide-react";
import heroImage from "@/public/Images/hero.jpg";

const highlights = [
  "Livestock and health records",
  "Daily milk and finance tracking",
  "Access matched to your team role",
];

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#f7f8f5] lg:grid lg:grid-cols-[minmax(400px,0.92fr)_1.08fr]">
      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#103d24] p-10 text-white lg:flex xl:p-14">
        <Image src={heroImage} alt="Dairy cattle in a green pasture" fill priority sizes="(max-width: 1280px) 45vw, 50vw" className="object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#103d24]/95 via-[#103d24]/85 to-[#0a2617]/95" />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-[#8ce0b4]"><Milk size={23} /></span>
            <span className="text-xl font-bold tracking-tight">Dairy<span className="text-[#8ce0b4]">Day</span></span>
          </Link>
        </div>

        <div className="relative z-10 my-16 max-w-xl">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#8ce0b4]">Dairy farm management</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">A clearer view of every part of your farm.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/75">Keep daily operations in one place, from animal health and milk collection to team records and farm finances.</p>
          <ul className="mt-9 space-y-4">{highlights.map((highlight) => <li key={highlight} className="flex items-center gap-3 text-sm font-medium text-white/85"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#8ce0b4]/15 text-[#8ce0b4]"><Check size={14} /></span>{highlight}</li>)}</ul>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-white/55"><span>Farm records, made easier.</span><Link href="/" className="inline-flex items-center gap-1.5 transition hover:text-white"><ArrowLeft size={14} /> Back to website</Link></div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between border-b border-[#e3ebe5] bg-white px-5 py-4 lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-[#173222]"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#e7f3ea] text-[#277547]"><Milk size={19} /></span>DairyDay</Link>
          <Link href="/" className="text-sm font-medium text-[#61796a]">Home</Link>
        </div>
        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-[460px]">{children}</div>
        </main>
        <div className="px-5 pb-5 text-center text-xs text-[#8a988f] lg:px-8">Your farm account is protected with secure sign-in.</div>
      </div>
    </div>
  );
}
