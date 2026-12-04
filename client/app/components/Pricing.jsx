'use client'
import { Check, Star, ArrowRight } from "lucide-react";
import Link from "next/link";
 
 const Pricing = () => {
   const plans = [
     {
       name: "Starter",
       description: "Perfect for small farms getting started",
       price: "29",
       period: "month",
       features: [
         "Up to 50 animals",
         "Basic milk tracking",
         "Simple invoicing",
         "Email support",
         "1 user account",
       ],
       popular: false,
     },
     {
       name: "Professional",
       description: "Best for growing dairy operations",
       price: "79",
       period: "month",
       features: [
         "Up to 200 animals",
         "Advanced milk analytics",
         "Full invoicing & billing",
         "Priority support",
         "5 user accounts",
         "Employee management",
         "Custom reports",
       ],
       popular: true,
     },
     {
       name: "Enterprise",
       description: "For large-scale dairy farms",
       price: "199",
       period: "month",
       features: [
         "Unlimited animals",
         "Complete analytics suite",
         "Advanced integrations",
         "24/7 dedicated support",
         "Unlimited users",
         "Custom development",
         "White-label options",
         "API access",
       ],
       popular: false,
     },
   ];
 
   return (
     <section id="pricing" className="bg-[#F6F1E9] py-20 sm:py-24">
       <div className="container mx-auto px-5 sm:px-8 lg:px-10">
         {/* Section Header */}
         <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
        <span className="inline-block px-4 py-2 rounded-full bg-[#0F7A5C]/10 text-[#0F7A5C] font-medium text-sm mb-4">
             Pricing
           </span>
           <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-[#1D2F28] mb-6">
             Simple, Transparent{" "}
            <span className="text-[#0F7A5C]">Pricing</span>
           </h2>
           <p className="text-lg text-[#667D74] leading-relaxed">
             Choose the plan that fits your farm. All plans include a 14-day free trial.
           </p>
         </div>
 
         {/* Pricing Cards */}
         <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3 lg:gap-7">
           {plans.map((plan) => (
             <div
               key={plan.name}
               className={`relative flex h-full flex-col rounded-3xl bg-white p-6 transition-shadow hover:shadow-xl sm:p-8 ${
                 plan.popular
                 ? "z-10 border-2 border-[#0F7A5C] shadow-xl md:scale-[1.03]"
                   : "border border-[#E3DED6] shadow-md"
               }`}
             >
               {/* Popular Badge */}
               {plan.popular && (
                 <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0F7A5C] text-[#FAF9F7] text-sm font-medium">
                     <Star className="w-4 h-4 fill-current" />
                     Most Popular
                   </div>
                 </div>
               )}
 
               {/* Plan Header */}
               <div className="text-center mb-8">
                 <h3 className="text-xl font-bold text-[#1D2F28] mb-2">{plan.name}</h3>
                 <p className="text-sm text-[#667D74] mb-4">{plan.description}</p>
                 <div className="flex items-baseline justify-center gap-1">
                   <span className="text-4xl font-bold text-[#1D2F28]">${plan.price}</span>
                   <span className="text-[#667D74]">/{plan.period}</span>
                 </div>
               </div>
 
               {/* Features */}
               <ul className="mb-8 flex-1 space-y-4">
                 {plan.features.map((feature) => (
                   <li key={feature} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-[#0F7A5C] shrink-0 mt-0.5" />
                     <span className="text-[#667D74]">{feature}</span>
                   </li>
                 ))}
               </ul>
 
               {/* CTA */}
               <Link href="/auth/register" className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-center font-semibold transition ${plan.popular ? "bg-[#0F7A5C] text-white shadow-md hover:bg-[#055F4A]" : "border border-[#0F7A5C]/25 bg-[#0F7A5C]/5 text-[#0F7A5C] hover:bg-[#0F7A5C]/10"}`}>
                 Start Free Trial <ArrowRight className="h-4 w-4" />
               </Link>
             </div>
           ))}
         </div>
       </div>
     </section>
   );
 };
 
 export default Pricing;
