'use client'
import {
  MilkOff,
  Milk,
   Receipt, 
   Wallet, 
   Users, 
  BarChart3,
  ArrowRight,
  HeartPulse
 } from "lucide-react";
 
 const Features = () => {
   const features = [
     {
      icon: HeartPulse,
       title: "Animal Management",
       description: "Track cattle details including breed, age, health records, and vaccination history. Never miss a health check.",
       color: "bg-[#0F7A5C]/10 text-[#0F7A5C]",
     },
     {
       icon: Milk,
       title: "Milk Production Tracking",
       description: "Daily milk collection records with quantity, quality metrics, and time logs. Monitor trends over time.",
       color: "bg-[#8B4F1D]/10 text-[#8B4F1D]",
     },
     {
       icon: Receipt,
       title: "Sales & Billing",
       description: "Manage customers, generate professional invoices, and track payments. Simplify your sales process.",
       color: "bg-[#1F8A4C]/10 text-[#1F8A4C]",
     },
     {
       icon: Wallet,
       title: "Expense Management",
       description: "Record feed costs, medical expenses, salaries, and maintenance. Keep your finances organized.",
       color: "bg-[#8B4F1D]/10 text-[#8B4F1D]",
     },
     {
       icon: Users,
       title: "Employee Management",
       description: "Maintain staff records, roles, attendance, and salary details. Build a stronger team.",
       color: "bg-[#0F7A5C]/10 text-[#0F7A5C]",
     },
     {
       icon: BarChart3,
       title: "Reports & Analytics",
       description: "View daily, weekly, and monthly reports for production, income, and expenses. Make data-driven decisions.",
       color: "bg-[#8B4F1D]/10 text-[#8B4F1D]",
     },
   ];
 
   return (
     <section id="features" className="bg-[#F6F1E9] py-20 sm:py-24">
       <div className="container mx-auto px-5 sm:px-8 lg:px-10">
         {/* Section Header */}
         <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
           <span className="inline-block px-4 py-2 rounded-full bg-[#0F7A5C]/10 text-[#0F7A5C] font-medium text-sm mb-4">
             Features
           </span>
           <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-[#1D2F28] mb-6">
             Everything You Need to{" "}
             <span className="text-[#0F7A5C]">Run Your Farm</span>
           </h2>
           <p className="text-base leading-relaxed text-[#667D74] sm:text-lg">
             Our comprehensive suite of tools helps you manage every aspect of your dairy operation, 
             from livestock care to financial reporting.
           </p>
         </div>
 
         {/* Features Grid */}
         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
           {features.map((feature, index) => (
             <div
               key={feature.title}
               className="group rounded-2xl border border-[#E8DFD2] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0F7A5C]/25 hover:shadow-xl sm:p-8"
               style={{ animationDelay: `${index * 0.1}s` }}
             >
               {/* Icon */}
               <div className={`inline-flex p-4 rounded-xl ${feature.color} mb-6 transition-transform group-hover:scale-110`}>
                 <feature.icon className="w-7 h-7" />
               </div>
 
               {/* Content */}
               <h3 className="text-xl font-bold text-[#1D2F28] mb-3">
                 {feature.title}
               </h3>
               <p className="text-[#667D74] leading-relaxed mb-4">
                 {feature.description}
               </p>
 
               {/* Link */}
               <a href="/auth/register" className="inline-flex items-center gap-2 font-semibold text-[#0F7A5C] transition-all hover:gap-3">
                 Get started <ArrowRight className="h-4 w-4" />
               </a>
             </div>
           ))}
         </div>
       </div>
     </section>
   );
 };
 
 export default Features;
