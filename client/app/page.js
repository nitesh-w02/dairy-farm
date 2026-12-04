"use client"
import Benefits from "./components/Benifits";
import CTA from "./components/CTA";
import Features from "./components/Features";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import Pricing from "./components/Pricing";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">

      {/* NAVBAR SECTION  */}
      <section>
        <Navbar/>
      </section>

      {/* HERO SECTION */}
      <section>
        <Hero/>
      </section>

      {/* FEATURES SECTION */}
      <section>
        <Features/>
      </section>

      {/* BENIFITS SECTION  */}
      <section>
        <Benefits/>
      </section>

       {/* PRICING SECTION  */}
      <section>
        <Pricing/>
      </section>

      {/* CTA SECTION  */}
      <section>
        <CTA/>
      </section>

    </main>
  );
}
