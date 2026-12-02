"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Phone,
  ArrowRight,
  Check,
  Shield,
} from "lucide-react";
import ButtonMotion from "@/components/ui/ButtonMotion";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import AboutMetricsGrid from "@/components/about/AboutMetricsGrid";
import AboutCorePillarsGrid from "@/components/about/AboutCorePillarsGrid";
import { CONTACT_DETAILS } from "@/lib/constants/navigation";

const VETTING_STANDARDS = [
  {
    step: "01",
    title: "Government DL & Police Verification",
    desc: "Every acting driver is authenticated against government transport records with thorough police background verification and local address checks.",
    badge: "Verified Identity",
  },
  {
    step: "02",
    title: "5+ Years Driving Experience",
    desc: "We only onboard seasoned drivers with a minimum of 5 years proven track record driving in Chennai city traffic and intercity national highways.",
    badge: "Road Experience",
  },
  {
    step: "03",
    title: "Transmission & Vehicle Mastery",
    desc: "Rigorous testing across manual gearboxes, clutch-free automatics (AMT, CVT, DCT, Torque Converter), premium SUVs, and electric vehicles.",
    badge: "All Transmissions",
  },
  {
    step: "04",
    title: "Chennai Route & Highway Fluency",
    desc: "Expert knowledge of Chennai shortcuts, bypass roads, peak-hour bottlenecks, and key highway routes across Tamil Nadu, Karnataka, and Andhra Pradesh.",
    badge: "Navigation Experts",
  },
  {
    step: "05",
    title: "Courteous & Professional Etiquette",
    desc: "Strict non-smoking policies, polite communication in Tamil and English, and utmost respect for your vehicle's cleanliness and family privacy.",
    badge: "Customer Courtesy",
  },
  {
    step: "06",
    title: "24/7 Dispatch & Instant Backup",
    desc: "Active operations desk monitoring every active trip, providing immediate replacement support and round-the-clock dispatch assistance.",
    badge: "Always Supported",
  },
];

export default function AboutPageClient() {
  return (
    <div className="min-h-screen bg-white">
      <PageBreadcrumb items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

      {/* 1. HERO SECTION */}
      <section className="bg-brand-navy text-white py-10 sm:py-14 relative overflow-hidden">
        {/* Subtle background ambient glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-orange/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Chennai&apos;s Trusted Acting Driver Service for Your Own Car
              </h1>

              <p className="text-white/80 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl">
                Key2Drive was founded with a singular purpose: to relieve Chennai car owners from everyday traffic exhaustion, parking hassles, and driving fatigue. We send background-verified, experienced acting drivers directly to your doorstep anywhere in Chennai—so you can travel in complete comfort inside your own car.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/book">
                  <ButtonMotion
                    variant="accent"
                    size="lg"
                    className="!rounded-full px-7 font-bold shadow-lg"
                    rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}
                  >
                    Book a Driver Now
                  </ButtonMotion>
                </Link>

                <a
                  href={`tel:${CONTACT_DETAILS.phoneTel}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-colors active:scale-95 shadow-sm"
                  title="Call Key2Drive Dispatch"
                >
                  <Phone className="w-4 h-4 text-brand-orange" />
                  <span>Call: {CONTACT_DETAILS.phoneDisplay}</span>
                </a>

                <a
                  href={CONTACT_DETAILS.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm transition-colors active:scale-95 shadow-sm"
                  title="WhatsApp Booking"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right Photo */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-slate-900">
                <img
                  src="/images/about-driver-indian.jpg"
                  alt="Key2Drive verified acting driver in Chennai"
                  width={600}
                  height={450}
                  className="w-full h-80 sm:h-96 object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 bg-emerald-500/90 text-white font-bold px-3 py-1 rounded-full shadow-md">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>100% Background Verified</span>
                  </div>
                  <div className="bg-black/50 text-white/90 backdrop-blur-md px-3 py-1 rounded-full font-medium">
                    New Perungalathur, Chennai
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. METRICS TRUST STRIP */}
      <section className="py-8 sm:py-10 bg-slate-50 border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AboutMetricsGrid />
        </div>
      </section>

      {/* 3. CORE VALUE PILLARS */}
      <section className="py-14 sm:py-16 bg-gradient-to-b from-white to-slate-50/60 border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
              Why Key2Drive Chennai
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-navy tracking-tight">
              Built Around Safety, Skill &amp; Transparency
            </h2>
          </div>
          <AboutCorePillarsGrid
            headingAs="h3"
            className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          />
        </div>
      </section>

      {/* 3. OUR STORY & MISSION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Story text */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                Our Story &amp; Purpose
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-navy tracking-tight leading-tight">
                Why Chennai Car Owners Rely on Key2Drive
              </h2>
              <div className="space-y-4 text-secondary-text text-sm sm:text-base leading-relaxed">
                <p>
                  Driving in Chennai is becoming more demanding by the day. Whether navigating peak-hour traffic jams on Mount Road, the IT corridor snarls on OMR, or heading out at 4:00 AM for a flight at Chennai International Airport (MAA), car owners frequently spend their energy fighting traffic rather than relaxing.
                </p>
                <p>
                  Key2Drive was founded to change that reality. We believe that your personal vehicle should be a sanctuary of comfort, not a source of driving fatigue. With our on-demand acting driver service, you get the best of both worlds: traveling in the privacy and hygiene of your own car, with a skilled, respectful driver at the wheel.
                </p>
                <p>
                  From short 4-hour city errands and full-day office commutes to long outstation family vacations to Pondicherry, Tirupati, or Coimbatore, Key2Drive ensures every kilometer is driven safely, smoothly, and punctually.
                </p>
              </div>

              {/* Core Promises List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 font-bold" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-brand-navy">
                    Zero Peak Surge Pricing
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 font-bold" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-brand-navy">
                    Police &amp; DL Authenticated
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 font-bold" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-brand-navy">
                    Manual, Automatic &amp; EV Ready
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 font-bold" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-brand-navy">
                    24/7 Doorstep Dispatch
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Feature Card */}
            <div className="lg:col-span-5 p-8 rounded-3xl bg-brand-warm-bg/60 border border-brand-border space-y-6 text-left">
              <div className="w-12 h-12 rounded-2xl bg-brand-orange/15 text-brand-orange flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-brand-navy">
                Key2Drive Safety &amp; Trust Guarantee
              </h3>
              <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
                Handing over your car keys requires absolute trust. That is why every Key2Drive driver is handpicked, background-checked, and regularly trained on defensive driving, polite communication, and emergency procedures.
              </p>
              <div className="p-4 rounded-xl bg-white border border-brand-border space-y-2">
                <div className="text-xs font-bold text-brand-navy uppercase tracking-wider">
                  Our Direct Guarantee:
                </div>
                <p className="text-xs text-secondary-text leading-relaxed">
                  If you are ever dissatisfied with your driver&apos;s punctuality or conduct, our 24/7 Chennai dispatch desk provides immediate driver replacement or full resolution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DRIVER VETTING PROCESS (6 STEPS) */}
      <section className="py-16 sm:py-20 bg-slate-50 border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
              Safety First
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
              How We Verify Every Acting Driver
            </h2>
            <p className="text-secondary-text text-sm sm:text-base">
              Before any driver is assigned to your car, they must clear our comprehensive 6-stage verification &amp; support process:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {VETTING_STANDARDS.map((std) => (
              <div
                key={std.step}
                className="p-6 rounded-2xl bg-white border border-brand-border shadow-xs hover:shadow-md hover:border-brand-orange/40 transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-brand-orange/80 bg-brand-orange/10 px-2.5 py-1 rounded-full">
                      Step {std.step}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {std.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-brand-navy group-hover:text-brand-orange transition-colors">
                    {std.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
                    {std.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FINAL CALL TO ACTION */}
      <section className="py-14 sm:py-18 bg-brand-navy text-white text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
            Book an Acting Driver in Chennai Today
          </h2>
          <p className="text-white/80 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Call our 24/7 Chennai dispatch desk or book online in 60 seconds. An experienced driver will arrive right at your doorstep.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
            <Link href="/book">
              <ButtonMotion
                variant="accent"
                size="lg"
                className="!rounded-full px-8 font-bold shadow-xl"
                rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}
              >
                Book a Driver Now
              </ButtonMotion>
            </Link>

            <a
              href={`tel:${CONTACT_DETAILS.phoneTel}`}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-lg transition-colors active:scale-95"
              title="Call Key2Drive"
            >
              <Phone className="w-4 h-4 text-slate-950 fill-current" />
              <span>Call: {CONTACT_DETAILS.phoneDisplay}</span>
            </a>

            <a
              href={CONTACT_DETAILS.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-extrabold shadow-lg transition-colors active:scale-95"
              title="WhatsApp Booking"
            >
              <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
