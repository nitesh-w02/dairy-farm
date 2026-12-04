"use client"

import { useState } from "react";
import { Menu, X, Milk } from "lucide-react";
import Link from "next/link";
 
 const Header = () => {
   const [isMenuOpen, setIsMenuOpen] = useState(false);
 
   const navLinks = [
     { name: "Features", href: "#features" },
     { name: "Benefits", href: "#benefits" },
     { name: "Pricing", href: "#pricing" },
     { name: "Contact", href: "#contact" },
   ];
 
   return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#E3DED6]/80 bg-[#FAF9F7]/90 backdrop-blur-xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
         <div className="flex items-center justify-between h-16 md:h-20">
           {/* Logo */}
           <Link href="/" className="flex items-center gap-2 group">
             <div className="p-2 rounded-lg bg-[#0F7A5C]/10 group-hover:bg-[#0F7A5C]/20 transition-colors">
               <Milk className="w-6 h-6 text-[#0F7A5C]" />
             </div>
             <span className="text-xl font-display font-bold text-[#1D2F28]">
               Dairy<span className="text-[#0F7A5C]">Day</span>
             </span>
           </Link>
 
           {/* Desktop Navigation */}
           <nav className="hidden md:flex items-center gap-8">
             {navLinks.map((link) => (
               <a
                 key={link.name}
                 href={link.href}
               className="text-sm font-medium text-[#52665D] transition-colors hover:text-[#0F7A5C]"
               >
                 {link.name}
               </a>
             ))}
           </nav>
 
           {/* Desktop CTA */}
           <div className="hidden md:flex items-center gap-5">
            <Link href="/auth/login" className="text-sm font-semibold text-[#1D2F28] transition-colors hover:text-[#0F7A5C]">Login</Link>
            <Link href="/auth/register" className="rounded-full bg-[#0F7A5C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#055F4A] hover:shadow-md">Get Started</Link>
           </div>
 
           {/* Mobile Menu button */}
           <button
             className="md:hidden p-2 text-[#1D2F28]"
             onClick={() => setIsMenuOpen(!isMenuOpen)}
             aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
             aria-expanded={isMenuOpen}
           >
             {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
           </button>
         </div>
 
         {/* Mobile Menu */}
         {isMenuOpen && (
           <div className="md:hidden py-4 border-t border-[#E3DED6] animate-slide-up">
             <nav className="flex flex-col gap-4">
               {navLinks.map((link) => (
                 <a
                   key={link.name}
                   href={link.href}
                   className="text-[#1F2A26] hover:text-[#1D2F28] font-medium transition-colors py-2"
                   onClick={() => setIsMenuOpen(false)}
                 >
                   {link.name}
                 </a>
               ))}
               <div className="flex flex-col gap-3 pt-4 border-t border-[#E3DED6]">
                 <Link href="/auth/login" className="w-full rounded-xl bg-[#F6F1E9] py-3 text-center font-semibold transition-colors hover:bg-[#E8DFD2]">Sign In</Link>
                 <Link href="/auth/register" className="w-full rounded-xl bg-[#0F7A5C] py-3 text-center font-semibold text-white transition-colors hover:bg-[#055F4A]">Get Started</Link>
               </div>
             </nav>
           </div>
         )}
       </div>
     </header>
   );
 };
 
 export default Header;
