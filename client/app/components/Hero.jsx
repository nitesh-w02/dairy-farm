'use client'
 import { ArrowRight, Play, CheckCircle2 } from "lucide-react";
 import heroImage from "@/public/Images/hero.jpg";
 
 const Hero = () => {
   const highlights = [
     "14-day free trial",
     "No credit card required",
     "Cancel anytime",
   ];
 
   return (
     <section className="relative flex min-h-[680px] items-center overflow-hidden pt-24 sm:min-h-[740px]">
       {/* Background Image with Overlay */}
       <div className="absolute inset-0">
         <img
           src={heroImage.src}
           alt="Modern dairy farm at sunrise"
           className="w-full h-full object-cover"
         />
         <div className="absolute inset-0 bg-gradient-to-r from-[#12251e]/95 via-[#12251e]/75 to-[#12251e]/35" />
         <div className="absolute inset-0 bg-gradient-to-t from-[#12251e]/65 via-transparent to-transparent" />
       </div>
 
       {/* Content */}
       <div className="container relative z-10 mx-auto px-5 sm:px-8 lg:px-10">
         <div className="max-w-3xl">
           {/* Badge */}
           <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0F7A5C]/20 backdrop-blur-sm border border-[#0F7A5C]/30 mb-6 animate-fade-in">
             <span className="w-2 h-2 rounded-full bg-[#0F7A5C] animate-pulse" />
             <span className="text-sm font-medium text-[#F2F0EC]">
               Trusted by 500+ dairy farms worldwide
             </span>
           </div>
 
           {/* Headline */}
           <h1 className="mb-6 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-7xl animate-slide-up">
             Smart Dairy Farm{" "}
             <span className="text-[#70D4B1]">Management</span>{" "}
             Made Simple
           </h1>
 
           {/* Description */}
           <p className="mb-8 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg animate-slide-up" style={{ animationDelay: "0.1s" }}>
             Streamline your dairy operations with our all-in-one platform. 
             Track livestock, monitor milk production, manage sales, and grow your business — all from one dashboard.
           </p>
 
           {/* CTAs */}
           <div className="mb-8 flex flex-col gap-3 sm:flex-row animate-slide-up" style={{ animationDelay: "0.2s" }}>
             <a href="/auth/register" className="rounded-full bg-[#0F7A5C] px-7 py-3.5 text-center font-semibold text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-[#0b8a66]">
               Start Free Trial
               <ArrowRight className="w-5 h-5 ml-2 inline" />
             </a>
             <a href="#features" className="rounded-full border border-white/35 px-7 py-3.5 text-center font-semibold text-white transition hover:bg-white/10">
               <Play className="w-5 h-5 mr-2 inline" />
               Watch Demo
             </a>
           </div>
 
           {/* Highlights */}
           <div className="flex flex-wrap items-center gap-6 animate-slide-up" style={{ animationDelay: "0.3s" }}>
             {highlights.map((item) => (
               <div key={item} className="flex items-center gap-2 text-[#F2F0EC]/80">
                 <CheckCircle2 className="h-5 w-5 text-[#70D4B1]" />
                 <span className="text-sm font-medium">{item}</span>
               </div>
             ))}
           </div>
         </div>
       </div>
 
       {/* Decorative Elements */}
       <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-[#FAF9F7] to-transparent z-20" />
     </section>
   );
 };
 
 export default Hero;
