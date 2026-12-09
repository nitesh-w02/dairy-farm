"use client";

import { useEffect, useState } from "react";
import { Check, Clock3, CreditCard, Sparkles } from "lucide-react";
import api from "@/app/lib/api";

const priceLabel = (plan) => new Intl.NumberFormat("en-US", { style: "currency", currency: plan.currency || "USD", maximumFractionDigits: 0 }).format(plan.priceMonthly);

export default function SubscriptionPage() {
  const [plans, setPlans] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState("");
  const [payments, setPayments] = useState([]);

  const load = async () => {
    const [planResponse, subscriptionResponse, paymentResponse] = await Promise.all([api.get("/public/plans"), api.get("/farm/subscription"), api.get("/farm/subscription/payments")]);
    setPlans(planResponse.data.plans || []);
    setSubscription(subscriptionResponse.data.subscription || null);
    setPayments(paymentResponse.data.payments || []);
  };

  useEffect(() => {
    load().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const choosePlan = async (planCode) => {
    setSelecting(planCode);
    try {
      const plan = plans.find((item) => item.code === planCode);
      if (!plan) return;
      if (!plan.priceMonthly) {
        const { data } = await api.post("/farm/subscription", { planCode });
        setSubscription(data.subscription);
        return;
      }
      const { data: orderData } = await api.post("/farm/subscription/order", { planCode, period: "monthly", idempotencyKey: crypto.randomUUID() });
      await new Promise((resolve, reject) => {
        if (window.Razorpay) return resolve();
        const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = resolve; script.onerror = () => reject(new Error("Payment checkout did not load")); document.body.appendChild(script);
      });
      const checkout = new window.Razorpay({
        key: orderData.keyId, amount: orderData.order.amount, currency: orderData.order.currency,
        name: "DairyDay", description: `${plan.name} monthly plan`, order_id: orderData.order.id,
        handler: async (response) => {
          await api.post("/farm/subscription/verify", response);
          await load();
        },
        modal: { ondismiss: () => setSelecting("") },
      });
      checkout.open();
    } finally {
      setSelecting("");
    }
  };

  const activePlan = subscription?.plan;
  const requestedPlan = subscription?.pendingPlan || (subscription?.status === "pending_payment" ? activePlan : null);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-[#35734c]">Farm account</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#10251a] sm:text-3xl">Subscription Packages</h1>
        <p className="mt-1 text-sm text-[#718278]">Compare plans and manage your farm’s package.</p>
      </div>

      <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700"><CreditCard size={19} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-[#14281d]">Current subscription</h2>
            {loading ? <p className="mt-1 text-sm text-[#7d8e84]">Loading subscription…</p> : subscription ? <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#526b5b]"><span className="font-semibold text-[#243a2c]">{activePlan?.name}</span><span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold capitalize text-amber-800">{subscription.status.replaceAll("_", " ")}</span>{subscription.periodEndsAt && <span className="text-xs text-[#829188]">Until {new Date(subscription.periodEndsAt).toLocaleDateString("en-IN")}</span>}</div> : <p className="mt-1 text-sm text-[#7d8e84]">No package selected yet.</p>}
            {requestedPlan && subscription?.pendingPlan && <p className="mt-2 text-xs text-[#8a6a30]">Requested change to {requestedPlan.name}; it will apply after payment setup.</p>}
          </div>
        </div>
      </section>

      {loading ? <div className="rounded-2xl border border-[#d9e4dc] bg-white p-10 text-center text-sm text-[#7d8e84]">Loading packages…</div> : plans.length === 0 ? <div className="rounded-2xl border border-[#d9e4dc] bg-white p-10 text-center text-sm text-[#7d8e84]">Packages are unavailable right now.</div> : <section className="grid gap-4 xl:grid-cols-3">{plans.map((plan) => {
        const isCurrent = activePlan?.code === plan.code && !subscription?.pendingPlan;
        const isPending = requestedPlan?.code === plan.code && (subscription?.pendingPlan || subscription?.status === "pending_payment");
        return <article key={plan.code} className={`relative flex flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${plan.recommended ? "border-[#277547] ring-1 ring-[#277547]" : "border-[#d9e4dc]"}`}>
          {plan.recommended && <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"><Sparkles size={14} /> Recommended</span>}
          <h2 className="text-xl font-bold text-[#14281d]">{plan.name}</h2>
          <p className="mt-1 min-h-10 text-sm text-[#7d8e84]">{plan.description}</p>
          <p className="mt-5 text-3xl font-bold text-[#10251a]">{priceLabel(plan)}<span className="ml-1 text-sm font-medium text-[#829188]">/ month</span></p>
          <ul className="my-6 flex-1 space-y-3">{plan.features.map((feature) => <li key={feature} className="flex items-start gap-2.5 text-sm text-[#526b5b]"><Check size={17} className="mt-0.5 shrink-0 text-[#277547]" />{feature}</li>)}</ul>
          <button type="button" disabled={Boolean(selecting) || isCurrent || isPending} onClick={() => choosePlan(plan.code)} className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-default disabled:opacity-60 ${plan.recommended ? "bg-[#14532d] text-white hover:bg-[#1e6a3b]" : "border border-[#d9e4dc] bg-[#f8faf8] text-[#31543d] hover:bg-[#edf3ee]"}`}>
            {selecting === plan.code ? "Saving…" : isCurrent ? "Current plan" : isPending ? "Pending payment" : subscription?.status === "active" ? "Request plan change" : "Select package"}
          </button>
        </article>;
      })}</section>}

      {subscription?.status === "pending_payment" && <p className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900"><Clock3 size={17} /> Complete checkout to activate this plan. The portal remains locked until the payment signature is verified by the server.</p>}
      {payments.length>0&&<section className="rounded-2xl border border-[#d9e4dc] bg-white p-5"><h2 className="font-bold text-[#14281d]">Payment history</h2><div className="mt-3 divide-y divide-[#edf1ed]">{payments.map((payment)=><div key={payment.orderId} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span>{payment.plan?.name} · {payment.period}</span><span className="capitalize text-[#526b5b]">{payment.currency} {payment.amount} · {payment.status}</span></div>)}</div></section>}
      <p className="text-xs text-[#8a988f]">Card and UPI checkout availability depends on Razorpay credentials configured by the platform administrator.</p>
    </div>
  );
}
