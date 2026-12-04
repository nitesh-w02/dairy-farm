'use client'
 import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
 
 const CTA = () => {
   return (
     <section id="contact" className="bg-[#FAF9F7] py-16 sm:py-24">
       <div className="container mx-auto px-5 sm:px-8 lg:px-10">
         <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#075b45,#13845f_55%,#287c48)] px-6 py-12 shadow-2xl shadow-[#0F7A5C]/15 sm:px-10 sm:py-16 lg:px-20 lg:py-20">
           {/* Decorative Elements */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-[#FAF9F7]/10 rounded-full blur-3xl" />
           <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#FAF9F7]/10 rounded-full blur-3xl" />
           
           <div className="relative z-10 text-center max-w-3xl mx-auto">
             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF9F7]/20 backdrop-blur-sm mb-6">
               <Sparkles className="w-4 h-4 text-[#FAF9F7]" />
               <span className="text-sm font-medium text-[#FAF9F7]">
                 Start your transformation today
               </span>
             </div>
 
             <h2 className="mb-6 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
               Ready to Modernize Your Dairy Farm?
             </h2>
 
             <p className="mb-10 text-base leading-relaxed text-white/80 sm:text-lg">
               Join thousands of farmers who have already simplified their operations with DairyDay. 
               Start your free trial today — no credit card required.
             </p>
 
             <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
               <Link href="/auth/register" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-[#0F7A5C] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#F6F1E9]">
                 Get Started Free
                 <ArrowRight className="w-5 h-5" />
               </Link>
               <a href="mailto:hello@dairyday.com?subject=Schedule%20a%20demo" className="inline-flex items-center justify-center rounded-full border border-white/35 bg-white/5 px-7 py-3.5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/10">
                 Schedule a Demo
               </a>
             </div>
           </div>
         </div>
       </div>
     </section>
   );
 };
 
 export default CTA;
