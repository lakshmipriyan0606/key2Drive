"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Car,
  ArrowRight,
  ChevronDown,
  MapPin,
  Phone,
  ArrowUpRight,
  BadgeIndianRupee,
} from "lucide-react";
import ButtonMotion from "@/components/ui/ButtonMotion";
import HeroVideoPlayer from "@/components/ui/HeroVideoPlayer";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import BookingJourneyRoadScroll from "@/components/home/BookingJourneyRoadScroll";
import ServiceShowcaseCard, { ShowcaseServiceItem } from "@/components/services/ServiceShowcaseCard";
import AboutMetricsGrid from "@/components/about/AboutMetricsGrid";
import AboutCorePillarsGrid from "@/components/about/AboutCorePillarsGrid";
import ScrollRevealSection, {
  MotionStagger,
  MotionItem,
  MotionHeading,
} from "@/components/ui/ScrollRevealSection";
import { accordionContentVariants } from "@/lib/motion/variants";
import { CONTACT_DETAILS, getServiceWhatsAppUrl } from "@/lib/constants/navigation";

const SERVICE_IMAGES: Record<string, string> = {
  "hourly-driver":
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
  "full-day-driver":
    "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800&auto=format&fit=crop",
  "airport-transfer":
    "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?q=80&w=800&auto=format&fit=crop",
  "outstation-driver":
    "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop",
  "corporate-services":
    "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
  "personal-chauffeur":
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
};

const SERVICE_CATEGORY_MAP: Record<string, string> = {
  "hourly-driver": "hourly",
  "hourly-driver-chennai": "hourly",
  "full-day-driver": "full-day",
  "full-day-driver-chennai": "full-day",
  "airport-transfer": "airport",
  "airport-driver-chennai": "airport",
  "outstation-driver": "outstation",
  "outstation-driver-chennai": "outstation",
  "corporate-chauffeur": "corporate",
  "corporate-services": "corporate",
  "personal-chauffeur": "personal",
  "monthly-driver": "monthly",
  "monthly-driver-chennai": "monthly",
};

const DEFAULT_SERVICES: ShowcaseServiceItem[] = [
  {
    id: "hourly",
    title: "Hourly Acting Driver",
    tagline: "For Chennai city traffic, shopping & errands",
    description: "Key2Drive hourly acting driver service allows you to book experienced drivers for shopping trips, business meetings, or errands in Chennai.",
    image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
    slug: "hourly-driver",
    featuresList: ["100% Verified Drivers", "Flexible Durations"],
  },
  {
    id: "full-day",
    title: "Full Day Driver",
    tagline: "8 hrs / 80 km for office & family",
    description: "Dedicated driver for 8 hours and 80 km. Ideal for office schedules, shopping, and multi-stop Chennai city commutes.",
    image: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800&auto=format&fit=crop",
    slug: "full-day-driver",
    featuresList: ["100% Verified Drivers", "Unlimited City Stops"],
  },
  {
    id: "airport",
    title: "Chennai Airport Transfers",
    tagline: "Punctual terminal drops & pickups at MAA",
    description: "On-time doorstep pickup and terminal transfer at Chennai Airport (MAA) with live flight arrival tracking.",
    image: "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?q=80&w=800&auto=format&fit=crop",
    slug: "airport-transfer",
    featuresList: ["24/7 Flight Tracking", "Zero Parking Hassle"],
  },
  {
    id: "outstation",
    title: "Outstation Trips",
    tagline: "Safe highway & weekend road trips",
    description: "Experienced long-distance highway driver for Pondicherry, Bangalore, Tirupati, and weekend getaways.",
    image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop",
    slug: "outstation-driver",
    featuresList: ["Highway Experts", "One-Way & Round Trips"],
  },
  {
    id: "monthly",
    title: "Monthly Basis Driver",
    tagline: "Fixed hours, verified full-time driver",
    description: "A reliable regular driver for your daily office commute and family school runs with leave backup guarantee.",
    image: "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
    slug: "monthly-driver-chennai",
    featuresList: ["100% Verified Drivers", "Leave Backup Included"],
  },
  {
    id: "corporate",
    title: "Corporate Driver",
    tagline: "Executive travel & corporate mobility",
    description: "Dedicated executive driver for business meetings, director commutes, and corporate travel in Chennai.",
    image: "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
    slug: "corporate-chauffeur",
    featuresList: ["Executive Etiquette", "Monthly GST Invoicing"],
  },
];

export default function HomePageClient() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [services, setServices] = useState<ShowcaseServiceItem[]>(DEFAULT_SERVICES);

  useEffect(() => {
    fetch("/api/services", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.services) && data.services.length > 0) {
          const seen = new Set<string>();
          const filtered = data.services.filter((svc: any) => {
            if (svc.slug.startsWith("test-")) return false;
            const normKey = SERVICE_CATEGORY_MAP[svc.slug] || svc.slug.replace("-chennai", "");
            if (seen.has(normKey)) return false;
            seen.add(normKey);
            return true;
          });
          const mapped: ShowcaseServiceItem[] = filtered.slice(0, 6).map((svc: any) => ({
            id: svc.slug,
            title: svc.title,
            tagline: svc.tagline || "",
            description: svc.description || "",
            features: svc.features,
            featuresList: svc.featuresList,
            image:
              svc.image ||
              svc.imageUrl ||
              SERVICE_IMAGES[svc.slug] ||
              SERVICE_IMAGES[svc.slug.replace("-chennai", "")] ||
              "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
            slug: svc.slug,
          }));
          setServices(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  const faqs = [
    {
      question: "How does the acting driver service work?",
      answer:
        "Key2Drive provides background-verified, professional drivers to drive your personal car in Chennai. You simply book online or call/WhatsApp our 24/7 dispatch desk with your pickup location and time, and our vetted driver arrives at your doorstep ready to drive.",
    },
    {
      question: "Are your drivers verified in Chennai?",
      answer:
        "Yes, 100%. Every Key2Drive driver undergoes rigorous identity verification, government driving licence validity screening, residential address verification, and practical road tests across both manual and automatic cars across Chennai.",
    },
    {
      question: "How much does an acting driver cost in Chennai?",
      answer:
        "Key2Drive offers transparent, competitive rates for hourly city errands, full-day packages, airport transfers, and outstation trips. We enforce a strict zero-surge policy with no hidden extras or peak-hour multipliers. You can check our complete rate tables on our dedicated Pricing page or speak directly with our 24/7 dispatch desk for an instant quote.",
    },
    {
      question: "Can I book an acting driver at night or on short notice?",
      answer:
        "Yes. Our dispatch desk operates 24 hours a day, 7 days a week. Whether you have an early morning 4:00 AM flight at Chennai Airport (MAA) or need a safe designated driver after a late dinner or party, you can call or WhatsApp us for prompt dispatch.",
    },
    {
      question: "Can I book an outstation driver from Chennai?",
      answer:
        "Yes, we specialize in outstation journeys from Chennai to Pondicherry, Mahabalipuram, Tirupati, Bangalore, Vellore, and all districts across Tamil Nadu. Our drivers have extensive highway and night driving experience.",
    },
    {
      question: "What if I need to extend my booking duration?",
      answer:
        "You can easily extend your booking duration by informing your driver or contacting our dispatch desk. Extra hours are billed at the transparent nominal extra-hour rate without any penalty.",
    },
  ];

  const serviceAreas = [
    {
      name: "Perungalathur & Vandalur",
      desc: "Our dispatch headquarters. Quick 15-minute response across New Perungalathur, GST Road, Kilambakkam (KCBT), and Kolapakkam.",
    },
    {
      name: "Tambaram & Chromepet",
      desc: "Comprehensive coverage across Tambaram Railway Station, Sanatorium, MEPZ, Chitlapakkam, and Hastinapuram.",
    },
    {
      name: "Velachery & Guindy",
      desc: "Prompt drivers for Phoenix Marketcity visits, Inner Ring Road, Guindy Industrial Estate, and connecting routes.",
    },
    {
      name: "Adyar & Besant Nagar",
      desc: "Serving South Chennai residential areas, ECR beach roads, family functions, and local hospital appointments.",
    },
    {
      name: "OMR IT Corridor",
      desc: "Serving Thoraipakkam, Sholinganallur, Navalur, Siruseri IT parks, and executive evening commutes.",
    },
    {
      name: "Anna Nagar & Central Chennai",
      desc: "Experienced drivers for Koyambedu, Kilpauk, T. Nagar shopping, Nungambakkam, and central business districts.",
    },
    {
      name: "Chennai Airport (MAA)",
      desc: "Guaranteed on-time terminal drop-offs and curb pick-ups with live flight arrival tracking at Meenambakkam.",
    },
    {
      name: "Porur & Vanagaram",
      desc: "Covering Mount-Poonamallee Road, DLF IT Park, Ramachandra Hospital visits, and bypass junctions.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-brand-warm-bg">
      {/* 1. CHENNAI-FOCUSED HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-navy text-white pt-8 pb-14 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-28">
        <div
          className="absolute inset-0 bg-radial-[at_top_right] from-brand-navy-deep/90 via-brand-navy to-brand-navy pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-1/3 -left-32 w-80 h-80 rounded-full bg-brand-orange/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Primary H1 & Chennai Value Proposition */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-left">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12] text-balance"
              >
                Acting Driver in Chennai <br />
                <span className="text-brand-orange">for Your Own Car</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: [0.23, 1, 0.32, 1] }}
                className="text-sm sm:text-base lg:text-lg text-white/80 max-w-xl leading-relaxed"
              >
                Need someone trustworthy to drive your car in Chennai traffic? Key2Drive sends a background-verified acting driver to your doorstep, ready to drive your Swift, Innova, Creta or luxury car, manual or automatic. Book by the hour, for a full day, for an airport trip or for an outstation journey. You relax; we drive.
              </motion.p>

              {/* Conversion Actions */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2"
              >
                <Link href="/book" className="w-full sm:w-auto">
                  <ButtonMotion
                    variant="accent"
                    size="lg"
                    className="w-full sm:w-auto !px-8 !py-3.5 sm:!py-4 !rounded-full text-sm font-bold shadow-xl justify-center"
                    rightIcon={<ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />}
                  >
                    Book a Driver Now
                  </ButtonMotion>
                </Link>

                <Link href="/services" className="w-full sm:w-auto">
                  <ButtonMotion
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto !px-7 !py-3.5 sm:!py-4 !rounded-full !bg-white/10 !text-white !border-white/20 hover:!bg-white/20 text-sm font-semibold justify-center"
                  >
                    Explore Services
                  </ButtonMotion>
                </Link>
              </motion.div>
            </div>

            {/* Right Column: Hero Visual with Real Indian Driver Context */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              <HeroVideoPlayer />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING QUICK TRUST STRIP */}
      <ScrollRevealSection direction="up" delayMs={50} className="-mt-6 sm:-mt-8 relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl lg:rounded-full border border-brand-border shadow-xl p-3.5 sm:p-5 backdrop-blur-md">
          <MotionStagger className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:divide-x lg:divide-brand-border" staggerDelay={0.06}>
            <MotionItem className="flex items-center gap-2.5 sm:gap-3 px-1 sm:px-2 justify-start group cursor-default">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="text-left min-w-0">
                <span className="font-bold text-xs sm:text-sm leading-tight text-brand-navy block group-hover:text-brand-orange transition-colors">Verified Drivers</span>
                <span className="text-[11px] text-secondary-text hidden sm:block truncate">Govt ID &amp; DL Verified</span>
              </div>
            </MotionItem>

            <MotionItem className="flex items-center gap-2.5 sm:gap-3 px-1 sm:px-2 justify-start lg:pl-6 group cursor-default">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="text-left min-w-0">
                <span className="font-bold text-xs sm:text-sm leading-tight text-brand-navy block group-hover:text-brand-orange transition-colors">24/7 Chennai Dispatch</span>
                <span className="text-[11px] text-secondary-text hidden sm:block truncate">Early flight or late night</span>
              </div>
            </MotionItem>

            <MotionItem className="flex items-center gap-2.5 sm:gap-3 px-1 sm:px-2 justify-start lg:pl-6 group cursor-default">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                <Car className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="text-left min-w-0">
                <span className="font-bold text-xs sm:text-sm leading-tight text-brand-navy block group-hover:text-brand-orange transition-colors">Your Own Car</span>
                <span className="text-[11px] text-secondary-text hidden sm:block truncate">Manual &amp; Automatic, SUV</span>
              </div>
            </MotionItem>

            <MotionItem className="flex items-center gap-2.5 sm:gap-3 px-1 sm:px-2 justify-start lg:pl-6 group cursor-default">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                <BadgeIndianRupee className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="text-left min-w-0">
                <span className="font-bold text-xs sm:text-sm leading-tight text-brand-navy block group-hover:text-brand-orange transition-colors">Zero Surge Pricing</span>
                <span className="text-[11px] text-secondary-text hidden sm:block truncate">Fixed transparent rates</span>
              </div>
            </MotionItem>
          </MotionStagger>
        </div>
      </ScrollRevealSection>

      {/* 3. ACTING DRIVER SERVICES IN CHENNAI (Linking to Dedicated URLs) */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionHeading className="text-center space-y-2 mb-10 sm:mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                Professional Acting Drivers
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
                Our Acting Driver Services in Chennai
              </h2>
              <p className="text-secondary-text text-sm sm:text-base max-w-2xl mx-auto">
                Professional, background-verified personal car drivers for your exact journey. Select your service for full details and instant booking.
              </p>
            </MotionHeading>

            <MotionStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.07}>
              {services.map((svc) => (
                <ServiceShowcaseCard key={svc.id} service={svc} headingAs="h3" />
              ))}
            </MotionStagger>

            {/* Action Button: View All Drive Sessions */}
            <div className="mt-10 sm:mt-12 text-center flex items-center justify-center">
              <Link href="/services">
                <ButtonMotion variant="accent" size="md" className="!rounded-full px-8 font-bold">
                  View All Drive Sessions
                </ButtonMotion>
              </Link>
            </div>
          </div>
        </section>
      </ScrollRevealSection>

      {/* 4. ABOUT KEY2DRIVE CHENNAI - BRAND NEW MODERN UI */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section id="about" className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50/60 border-y border-brand-border relative overflow-hidden">
          {/* Subtle ambient light glows */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
          <div className="absolute bottom-0 left-10 w-80 h-80 bg-brand-navy/5 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Header Badge & Title */}
            <MotionHeading className="text-center space-y-2 max-w-3xl mx-auto mb-12 sm:mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                About Key2Drive Chennai
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-brand-navy tracking-tight text-balance">
                Chennai&apos;s Trusted Acting Driver Service for Your Own Car
              </h2>
              <p className="text-secondary-text text-sm sm:text-base sm:leading-relaxed">
                Founded to relieve Chennai car owners from everyday traffic exhaustion, Key2Drive connects you with thoroughly verified, polite, and skilled acting drivers. Whether it&apos;s peak-hour traffic on Mount Road, early morning airport drops, or weekend highway journeys, we drive your car safely while you sit back and relax.
              </p>
            </MotionHeading>

            {/* Main Grid: Story Card + 4 Pillar Features */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12 sm:mb-16">
              {/* Left: Visual Highlight Card with Driver Image & Core Mission */}
              <div className="lg:col-span-5 rounded-3xl bg-brand-navy text-white overflow-hidden shadow-xl border border-white/10 flex flex-col justify-between">
                <div className="relative h-60 sm:h-64 overflow-hidden bg-slate-900">
                  <img
                    src="/images/about-driver-indian.jpg"
                    alt="Key2Drive professional acting driver in Chennai"
                    width={600}
                    height={400}
                    className="w-full h-full object-cover object-top"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/40 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/90 text-white font-bold text-xs shadow-md">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Govt ID &amp; DL Verified</span>
                    </span>
                    <span className="text-xs text-white/90 font-semibold bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full">
                      Chennai Headquarters
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-4 flex-1 flex flex-col justify-between text-left">
                  <div className="space-y-3">
                    <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                      Your Car, Your Schedule, Our Experienced Drivers
                    </h3>
                    <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
                      Headquartered at New Perungalathur, Key2Drive deploys seasoned drivers across all Chennai localities within 25–45 minutes. From compact hatchbacks to executive SUVs and electric vehicles, every drive is treated with maximum caution and respect.
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <Link href="/book">
                      <ButtonMotion
                        variant="accent"
                        size="md"
                        className="!rounded-full px-6 font-bold text-xs shadow-md"
                        rightIcon={<ArrowRight className="w-3.5 h-3.5 ml-1" />}
                      >
                        Book an Acting Driver
                      </ButtonMotion>
                    </Link>
                    <Link
                      href="/about"
                      className="inline-flex items-center gap-1 text-xs font-bold text-white/90 hover:text-brand-orange transition-colors py-2 px-3 rounded-full hover:bg-white/5"
                    >
                      <span>Read Our Full Story</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right: 4 Core Value Pillars Grid */}
              <div className="lg:col-span-7">
                <AboutCorePillarsGrid headingAs="h4" className="grid-cols-1 sm:grid-cols-2 h-full" />
              </div>
            </div>

            {/* Metrics Trust Strip */}
            <AboutMetricsGrid className="pt-2" />
          </div>
        </section>
      </ScrollRevealSection>

      {/* 5. HOW TO BOOK AN ACTING DRIVER IN CHENNAI - INTERACTIVE JOURNEY ROAD */}
      <BookingJourneyRoadScroll />

      {/* 6. CHENNAI SERVICE AREAS */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section className="py-12 sm:py-16 bg-white border-y border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionHeading className="text-center space-y-2 mb-10 sm:mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                Local Chennai Reach
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
                Areas We Serve in Chennai
              </h2>
              <p className="text-secondary-text text-sm sm:text-base max-w-2xl mx-auto">
                Headquartered at New Perungalathur, Key2Drive covers Chennai metropolitan area and the GST/OMR corridors with reliable doorstep driver allocation:
              </p>
            </MotionHeading>

            <MotionStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left" staggerDelay={0.05}>
              {serviceAreas.map((area) => (
                <MotionItem key={area.name}>
                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="p-5 rounded-2xl bg-brand-warm-bg/60 border border-brand-border hover:border-brand-orange/40 hover:bg-white transition-colors shadow-xs h-full flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                        <h3 className="font-bold text-sm text-brand-navy">{area.name}</h3>
                      </div>
                      <p className="text-xs text-secondary-text leading-relaxed">{area.desc}</p>
                    </div>
                  </motion.div>
                </MotionItem>
              ))}
            </MotionStagger>

            <div className="mt-8 text-center">
              <p className="text-xs text-secondary-text">
                Looking for an acting driver near you? Call our dispatch desk at{" "}
                <a href={`tel:${CONTACT_DETAILS.phoneTel}`} className="font-bold text-brand-orange hover:underline">
                  {CONTACT_DETAILS.phoneDisplay}
                </a>{" "}
                for immediate driver availability in your neighbourhood.
              </p>
            </div>
          </div>
        </section>
      </ScrollRevealSection>

      {/* 7. ACTING DRIVER FAQS (Chennai FAQ Section) */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionHeading className="text-center space-y-2 mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                Acting Driver FAQ
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
                Frequently Asked Questions about Acting Driver Service in Chennai
              </h2>
              <p className="text-secondary-text text-sm sm:text-base">
                Clear answers regarding bookings, safety protocols, charges, and driver allocation across Chennai.
              </p>
            </MotionHeading>

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={faq.question}
                    className="border border-brand-border rounded-2xl overflow-hidden bg-white transition-colors"
                  >
                    <button
                      id={`faq-btn-${index}`}
                      type="button"
                      onClick={() => toggleFaq(index)}
                      className="w-full flex items-center justify-between p-5 text-left bg-brand-warm-bg/40 hover:bg-brand-warm-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange cursor-pointer"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${index}`}
                    >
                      <span className="font-bold text-brand-navy text-sm sm:text-base pr-4">
                        {faq.question}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="shrink-0 text-secondary-text"
                        aria-hidden="true"
                      >
                        <ChevronDown
                          className={`w-5 h-5 ${isOpen ? "text-brand-orange" : ""}`}
                        />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-answer-${index}`}
                          role="region"
                          aria-labelledby={`faq-btn-${index}`}
                          initial="collapsed"
                          animate="open"
                          exit="collapsed"
                          variants={accordionContentVariants}
                          className="overflow-hidden border-t border-brand-border/60"
                        >
                          <div className="p-5 pt-3 bg-white text-xs sm:text-sm text-secondary-text leading-relaxed">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollRevealSection>

      {/* 8. FINAL CALL TO ACTION BANNER */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section className="py-12 sm:py-14 bg-brand-navy text-white text-center space-y-6 relative overflow-hidden">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <MotionHeading className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
                Book an Experienced Acting Driver in Chennai Today
              </h2>
              <p className="text-white/80 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                Whether for your daily city commute, early morning Chennai airport transfer, or a weekend family trip, let Key2Drive take the wheel of your car.
              </p>
            </MotionHeading>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link href="/book">
                <ButtonMotion
                  variant="accent"
                  size="lg"
                  className="!rounded-full !px-8 shadow-xl font-bold"
                  rightIcon={<ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" />}
                >
                  Book a Driver Now
                </ButtonMotion>
              </Link>

              <motion.a
                href={`tel:${CONTACT_DETAILS.phoneTel}`}
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange tabular-nums"
                title="Call Now for Instant Driver Dispatch"
                aria-label={`Call dispatch at ${CONTACT_DETAILS.phoneDisplay}`}
              >
                <Phone className="w-4 h-4 text-slate-950 fill-current" aria-hidden="true" />
                <span>Call: <span translate="no">{CONTACT_DETAILS.phoneDisplay}</span></span>
              </motion.a>

              <motion.a
                href={CONTACT_DETAILS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-extrabold shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Chat on WhatsApp"
                aria-label="WhatsApp Booking with greeting"
              >
                <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                <span>WhatsApp</span>
              </motion.a>
            </div>
          </div>
        </section>
      </ScrollRevealSection>
    </div>
  );
}
