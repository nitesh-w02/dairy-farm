"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, Star } from "lucide-react";
import Link from "next/link";
import api from "@/app/lib/api";

const price = (plan) => new Intl.NumberFormat("en-US", { style: "currency", currency: plan.currency || "USD", maximumFractionDigits: 0 }).format(plan.priceMonthly);

export default function Pricing() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const loadPlans = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/public/plans");
      setPlans(data.plans || []);
      setFailed(false);
    } catch {
      setPlans([]);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadPlans(); }, [loadPlans]);

  return (
    <section id="pricing" className="bg-[#F6F1E9] py-20 sm:py-24">
      <div className="container mx-auto px-5 sm:px-8 lg:px-10">
        <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <span className="mb-4 inline-block rounded-full bg-[#0F7A5C]/10 px-4 py-2 text-sm font-medium text-[#0F7A5C]">Packages</span>
          <h2 className="mb-6 text-3xl font-bold text-[#1D2F28] sm:text-4xl lg:text-5xl">Simple, Transparent <span className="text-[#0F7A5C]">Pricing</span></h2>
          <p className="text-lg leading-relaxed text-[#667D74]">Choose a package for your farm. Package selection and billing are managed in your dashboard.</p>
        </div>

        {loading ? <div className="mx-auto max-w-5xl rounded-3xl border border-[#E3DED6] bg-white p-12 text-center text-sm text-[#667D74]">Loading current packages…</div> : failed ? <div className="mx-auto max-w-5xl rounded-3xl border border-[#E3DED6] bg-white p-10 text-center"><p className="text-sm text-[#667D74]">Packages are temporarily unavailable.</p><button type="button" onClick={loadPlans} className="mt-4 rounded-full bg-[#0F7A5C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#055F4A]">Try again</button></div> : <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3 lg:gap-7">
          {plans.map((plan) => <article key={plan.code} className={`relative flex h-full flex-col rounded-3xl bg-white p-6 transition-shadow hover:shadow-xl sm:p-8 ${plan.recommended ? "z-10 border-2 border-[#0F7A5C] shadow-xl md:scale-[1.03]" : "border border-[#E3DED6] shadow-md"}`}>
            {plan.recommended && <div className="absolute -top-4 left-1/2 -translate-x-1/2"><span className="flex items-center gap-1.5 rounded-full bg-[#0F7A5C] px-4 py-1.5 text-sm font-medium text-[#FAF9F7]"><Star className="h-4 w-4 fill-current" /> Recommended</span></div>}
            <div className="mb-8 text-center"><h3 className="mb-2 text-xl font-bold text-[#1D2F28]">{plan.name}</h3><p className="mb-4 min-h-10 text-sm text-[#667D74]">{plan.description}</p><div className="flex items-baseline justify-center gap-1"><span className="text-4xl font-bold text-[#1D2F28]">{price(plan)}</span><span className="text-[#667D74]">/month</span></div></div>
            <ul className="mb-8 flex-1 space-y-4">{plan.features.map((feature) => <li key={feature} className="flex items-start gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[#0F7A5C]" /><span className="text-[#667D74]">{feature}</span></li>)}</ul>
            <Link href="/auth/register" className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-center font-semibold transition ${plan.recommended ? "bg-[#0F7A5C] text-white shadow-md hover:bg-[#055F4A]" : "border border-[#0F7A5C]/25 bg-[#0F7A5C]/5 text-[#0F7A5C] hover:bg-[#0F7A5C]/10"}`}>Create account <ArrowRight className="h-4 w-4" /></Link>
          </article>)}
          {plans.length === 0 && <p className="col-span-full text-center text-sm text-[#667D74]">No packages are published yet.</p>}
        </div>}
        <p className="mt-8 text-center text-xs text-[#829188]">Package prices are shown in the currency published for each plan. Online checkout is not configured.</p>
      </div>
    </section>
  );
}
