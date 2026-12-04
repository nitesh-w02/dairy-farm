'use client'
import { 
   Clock, 
   TrendingUp, 
   Globe, 
   FileText, 
   Scaling,
   Shield
 } from "lucide-react";
 
 const Benefits = () => {
   const benefits = [
     {
       icon: Clock,
       title: "Save Time",
       description: "Reduce manual paperwork and automate routine tasks",
     },
     {
       icon: TrendingUp,
       title: "Boost Productivity",
       description: "Improve efficiency and increase farm profitability",
     },
     {
       icon: Globe,
       title: "Access Anywhere",
       description: "Cloud-based solution accessible from any device",
     },
     {
       icon: FileText,
       title: "Detailed Reports",
       description: "Make better decisions with comprehensive analytics",
     },
     {
       icon: Scaling,
       title: "Scalable Solution",
       description: "Grows with your farm from small to large operations",
     },
     {
       icon: Shield,
       title: "Secure & Reliable",
       description: "Your data is protected with enterprise-grade security",
     },
   ];
 
   return (
     <section id="benefits" className="bg-[#FAF9F7] py-20 sm:py-24">
       <div className="container mx-auto px-5 sm:px-8 lg:px-10">
         <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
           {/* Left Content */}
           <div>
             <span className="inline-block px-4 py-2 rounded-full bg-[#8B4F1D]/10 text-[#8B4F1D] font-medium text-sm mb-4">
               Why Choose Us
             </span>
             <h2 className="mb-6 text-3xl font-bold tracking-tight text-[#1D2F28] sm:text-4xl lg:text-5xl">
               Transform Your{" "}
               <span className="text-[#0F7A5C]">Dairy Business</span>
             </h2>
             <p className="mb-8 text-base leading-relaxed text-[#667D74] sm:text-lg">
               DairyDay helps you move from traditional methods to modern, 
               efficient farm management. Join hundreds of farmers who have 
               already transformed their operations.
             </p>
 
             {/* Stats */}
             <div className="grid grid-cols-3 gap-3 sm:gap-5">
            <div className="text-center p-4 rounded-xl bg-[#F6F1E9]">
                 <div className="mb-1 text-2xl font-bold text-[#0F7A5C] sm:text-3xl">500+</div>
                 <div className="text-xs text-[#667D74] sm:text-sm">Farms</div>
               </div>
            <div className="text-center p-4 rounded-xl bg-[#F6F1E9]">
                 <div className="mb-1 text-2xl font-bold text-[#0F7A5C] sm:text-3xl">50K+</div>
                 <div className="text-xs text-[#667D74] sm:text-sm">Animals</div>
               </div>
            <div className="text-center p-4 rounded-xl bg-[#F6F1E9]">
                 <div className="mb-1 text-2xl font-bold text-[#0F7A5C] sm:text-3xl">99%</div>
                 <div className="text-xs text-[#667D74] sm:text-sm">Uptime</div>
               </div>
             </div>
           </div>
 
           {/* Right - Benefits Grid */}
           <div className="grid gap-4 sm:grid-cols-2">
             {benefits.map((benefit, index) => (
               <div
                 key={benefit.title}
                 className="flex items-start gap-4 rounded-2xl border border-[#E3DED6] bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#0F7A5C]/30 hover:shadow-lg"
               >
                 <div className="shrink-0 p-3 rounded-lg bg-[#0F7A5C]/10">
                   <benefit.icon className="w-5 h-5 text-[#0F7A5C]" />
                 </div>
                 <div>
                   <h3 className="font-bold text-[#1D2F28] mb-1">{benefit.title}</h3>
                   <p className="text-sm text-[#667D74]">{benefit.description}</p>
                 </div>
               </div>
             ))}
           </div>
         </div>
       </div>
     </section>
   );
 };
 
 export default Benefits;
