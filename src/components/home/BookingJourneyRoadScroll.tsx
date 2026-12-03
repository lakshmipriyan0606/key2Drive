"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import type { JourneyStepContent } from "@/lib/cms/pageContentDefaults";

// Normalized road path progress corresponding to the 3 pins
const PIN_PROGRESS = {
  1: 0.04,
  2: 0.5,
  3: 0.96,
};

const SCROLL_TARGETS = {
  1: 0.0,
  2: 0.5,
  3: 1.0,
};

interface JourneyStepData {
  num: 1 | 2 | 3;
  mobileTab: string;
  desktopTab: string;
  eyebrow: string;
  sublabel: string;
  title: string;
  description: string;
  desktopLeft: string;
  desktopTop: string;
  stemClass: string;
}

const JOURNEY_STEPS: readonly JourneyStepData[] = [
  {
    num: 1,
    mobileTab: "1. Details",
    desktopTab: "1. Trip Details",
    eyebrow: "Step 01 • Trip Request",
    sublabel: "Call, WhatsApp or Web",
    title: "Share Your Trip Details",
    description:
      "Contact us with your pickup location in Chennai, date, start time, and car type (manual or automatic). Book quickly by phone, WhatsApp, or our simple online form.",
    desktopLeft: "215px",
    desktopTop: "36px",
    stemClass: "-bottom-7 left-[145px] border-amber-400",
  },
  {
    num: 2,
    mobileTab: "2. Confirm",
    desktopTab: "2. Confirmation",
    eyebrow: "Step 02 • Driver Dispatch",
    sublabel: "Police & DL Verified",
    title: "Driver & Rate Confirmation",
    description:
      "Our dispatch desk assigns an experienced, background-verified driver nearest to you and locks in your transparent fixed fare before the trip begins.",
    desktopLeft: "1065px",
    desktopTop: "232px",
    stemClass: "-top-7 left-[195px] border-amber-400/80",
  },
  {
    num: 3,
    mobileTab: "3. Arrival",
    desktopTab: "3. Doorstep Arrival",
    eyebrow: "Step 03 • Doorstep Arrival",
    sublabel: "Pay After Journey",
    title: "Doorstep Pickup & Safe Journey",
    description:
      "Your driver arrives punctually at your doorstep and drives your car safely through Chennai traffic. Sit back, relax, and pay only after completing your journey.",
    desktopLeft: "1935px",
    desktopTop: "36px",
    stemClass: "-bottom-7 left-[225px] border-amber-400/80",
  },
];

interface BookingJourneyRoadScrollProps {
  badge?: string;
  heading?: string;
  subtitle?: string;
  steps?: JourneyStepContent[];
}

export default function BookingJourneyRoadScroll({
  badge = "Easy 3-Step Booking",
  heading = "How to Book an Acting Driver in Chennai",
  subtitle = "Book an experienced, background-verified driver for your own car in three effortless steps with transparent pricing and zero paperwork.",
  steps: customSteps,
}: BookingJourneyRoadScrollProps = {}) {
  const mergedSteps = useMemo(() => {
    if (!customSteps || customSteps.length === 0) return JOURNEY_STEPS;
    return JOURNEY_STEPS.map((defStep, idx) => {
      const override = customSteps[idx];
      return override ? { ...defStep, ...override, num: defStep.num } : defStep;
    });
  }, [customSteps]);
  const scrollSectionRef = useRef<HTMLElement | null>(null);
  const horizontalTrackRef = useRef<HTMLDivElement | null>(null);
  const roadPathRef = useRef<SVGPathElement | null>(null);
  const activeDotsPathRef = useRef<SVGPathElement | null>(null);
  const sedanCarRef = useRef<SVGGElement | null>(null);
  const wheelRearRef = useRef<SVGGElement | null>(null);
  const wheelFrontRef = useRef<SVGGElement | null>(null);

  // Checkpoint Pin Refs
  const pinPulseRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pinRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pinCoreRefs = useRef<(SVGCircleElement | null)[]>([]);

  // Milestone Card & Badge Refs (desktop) + mobile step refs
  const milestoneCardRefs = useRef<(HTMLElement | null)[]>([]);
  const cardBadgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileStepRefs = useRef<(HTMLElement | null)[]>([]);

  // Active step state for React pills
  const [activeStep, setActiveStep] = useState<number>(1);
  const activeStepRef = useRef<number>(1);

  /**
   * Smoothly scroll window to Step 1, 2, or 3
   */
  const scrollToStep = useCallback((stepNum: number) => {
    if (window.innerWidth < 768) {
      const targetEl = mobileStepRefs.current[stepNum - 1];
      activeStepRef.current = stepNum;
      setActiveStep(stepNum);
      if (targetEl) {
        const y = targetEl.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
      return;
    }

    const scrollSection = scrollSectionRef.current;
    if (!scrollSection) return;

    const sectionTop = scrollSection.offsetTop;
    const scrollableDistance = scrollSection.offsetHeight - window.innerHeight;
    const targetNorm = SCROLL_TARGETS[stepNum as 1 | 2 | 3] ?? 0;
    const targetScrollY = sectionTop + scrollableDistance * targetNorm;

    window.scrollTo({
      top: targetScrollY,
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    const scrollSection = scrollSectionRef.current;
    const horizontalTrack = horizontalTrackRef.current;
    const roadPath = roadPathRef.current;
    const activeDotsPath = activeDotsPathRef.current;
    const sedanCar = sedanCarRef.current;
    const wheelRear = wheelRearRef.current;
    const wheelFront = wheelFrontRef.current;

    let targetScrollProgress = 0;
    let smoothedProgress = 0;
    let prevSmoothedProgress = 0;
    let wheelAngle = 0;
    let totalRoadLength = 0;
    let rafId: number | null = null;

    if (roadPath && typeof roadPath.getTotalLength === "function") {
      totalRoadLength = roadPath.getTotalLength();
    }

    const readScrollProgress = () => {
      if (!scrollSection) return;
      const rect = scrollSection.getBoundingClientRect();
      const scrollableDistance = scrollSection.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 0) {
        targetScrollProgress = 0;
        return;
      }
      const scrolled = -rect.top;
      targetScrollProgress = Math.max(0, Math.min(1, scrolled / scrollableDistance));
    };

    const updateMilestoneDOM = (step: number) => {
      [1, 2, 3].forEach((n) => {
        const idx = n - 1;
        const card = milestoneCardRefs.current[idx];
        const badge = cardBadgeRefs.current[idx];
        const pulse = pinPulseRefs.current[idx];
        const ring = pinRingRefs.current[idx];
        const core = pinCoreRefs.current[idx];

        const isCurrent = n === step;
        const isPassed = n <= step;

        if (card) {
          if (isCurrent) {
            card.classList.remove(
              "border-slate-200/90",
              "shadow-[0_14px_34px_-12px_rgba(15,23,42,0.08)]"
            );
            card.classList.add(
              "border-2",
              "border-amber-400",
              "shadow-[0_20px_45px_-15px_rgba(245,158,11,0.25)]"
            );
          } else {
            card.classList.remove(
              "border-2",
              "border-amber-400",
              "shadow-[0_20px_45px_-15px_rgba(245,158,11,0.25)]"
            );
            card.classList.add(
              "border",
              "border-slate-200/90",
              "shadow-[0_14px_34px_-12px_rgba(15,23,42,0.08)]"
            );
          }
        }

        if (badge) {
          if (isCurrent) {
            badge.className =
              "w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white font-bold text-sm sm:text-base flex items-center justify-center shadow-md shadow-amber-500/25 shrink-0 transition-all duration-300";
          } else {
            badge.className =
              "w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-100 text-[#EA580C] font-bold text-sm sm:text-base flex items-center justify-center shrink-0 transition-all duration-300";
          }
        }

        if (pulse) pulse.setAttribute("opacity", isCurrent ? "0.28" : "0");
        if (ring) ring.setAttribute("stroke", isPassed ? "#F59E0B" : "#CBD5E1");
        if (core) core.setAttribute("fill", isPassed ? "#EA580C" : "#94A3B8");
      });
    };

    const renderFrame = (progress: number, velocity: number) => {
      const viewportW = window.innerWidth;
      const trackW = horizontalTrack ? horizontalTrack.offsetWidth : 2520;

      // 1. Horizontal Pan
      const scaleFactor = trackW / 2520;
      const startFocusX = 390 * scaleFactor;
      const endFocusX = 2130 * scaleFactor;
      const currentFocusX = startFocusX + (endFocusX - startFocusX) * progress;

      let translateX = viewportW * 0.5 - currentFocusX;
      const minTranslate = Math.min(0, viewportW - trackW + 60 * scaleFactor);
      const maxTranslate = Math.max(0, 60 * scaleFactor);
      translateX = Math.max(minTranslate, Math.min(maxTranslate, translateX));

      if (horizontalTrack) {
        horizontalTrack.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;
      }

      // 2. Car Kinematics along SVG Path
      const roadProgress = PIN_PROGRESS[1] + (PIN_PROGRESS[3] - PIN_PROGRESS[1]) * progress;

      if (
        roadPath &&
        sedanCar &&
        totalRoadLength > 0 &&
        typeof roadPath.getPointAtLength === "function"
      ) {
        const dist = roadProgress * totalRoadLength;
        const pt = roadPath.getPointAtLength(dist);

        const lookAhead = 4;
        const ptBefore = roadPath.getPointAtLength(Math.max(0, dist - lookAhead));
        const ptAfter = roadPath.getPointAtLength(Math.min(totalRoadLength, dist + lookAhead));
        const angleDeg = (Math.atan2(ptAfter.y - ptBefore.y, ptAfter.x - ptBefore.x) * 180) / Math.PI;

        // Position car with tire offset (-23px)
        sedanCar.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(2)}, ${(pt.y - 23).toFixed(2)}) rotate(${angleDeg.toFixed(2)})`
        );

        // Rotate wheel spokes proportional to velocity
        wheelAngle += velocity * 4200;
        if (wheelRear) wheelRear.setAttribute("transform", `translate(-21, 11) rotate(${wheelAngle.toFixed(1)})`);
        if (wheelFront) wheelFront.setAttribute("transform", `translate(22, 11) rotate(${wheelAngle.toFixed(1)})`);

        // 3. Illuminate active dotted route
        if (activeDotsPath) {
          const dashList: number[] = [];
          let covered = 0;
          while (covered < dist) {
            const dLen = Math.min(9, dist - covered);
            dashList.push(dLen);
            covered += dLen;
            if (covered < dist) {
              const gLen = Math.min(13, dist - covered);
              dashList.push(gLen);
              covered += gLen;
            }
          }
          dashList.push(0, totalRoadLength + 100);
          activeDotsPath.setAttribute("stroke-dasharray", dashList.join(" "));
        }
      }

      // 4. Smooth Cross-Fade of Milestone Cards to prevent overlap
      let op1 = 0;
      if (progress <= 0.16) {
        op1 = 1;
      } else if (progress <= 0.36) {
        op1 = 1 - (progress - 0.16) / 0.20;
      } else {
        op1 = 0;
      }

      let op2 = 0;
      if (progress < 0.20) {
        op2 = 0;
      } else if (progress <= 0.38) {
        op2 = (progress - 0.20) / 0.18;
      } else if (progress <= 0.62) {
        op2 = 1;
      } else if (progress <= 0.80) {
        op2 = 1 - (progress - 0.62) / 0.18;
      } else {
        op2 = 0;
      }

      let op3 = 0;
      if (progress < 0.64) {
        op3 = 0;
      } else if (progress <= 0.82) {
        op3 = (progress - 0.64) / 0.18;
      } else {
        op3 = 1;
      }

      const cardOpacities = [op1, op2, op3];
      cardOpacities.forEach((op, idx) => {
        const card = milestoneCardRefs.current[idx];
        if (card) {
          card.style.opacity = op.toFixed(3);
          card.style.pointerEvents = op > 0.15 ? "auto" : "none";
          card.style.visibility = op > 0.005 ? "visible" : "hidden";
          const translateY = ((1 - op) * 16).toFixed(1);
          const scale = (0.95 + op * 0.05).toFixed(3);
          card.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
        }
      });

      // 5. Determine Active Milestone Step
      let step = 1;
      if (progress >= 0.72) {
        step = 3;
      } else if (progress >= 0.28) {
        step = 2;
      }

      if (step !== activeStepRef.current) {
        activeStepRef.current = step;
        setActiveStep(step);
        updateMilestoneDOM(step);
      }
    };

    // 60fps / 120fps LERP Loop (desktop/tablet >= 768px only)
    const tick = () => {
      if (window.innerWidth >= 768) {
        readScrollProgress();

        const delta = targetScrollProgress - smoothedProgress;
        if (Math.abs(delta) > 0.0001) {
          smoothedProgress += delta * 0.15;
        } else {
          smoothedProgress = targetScrollProgress;
        }

        const velocity = smoothedProgress - prevSmoothedProgress;
        prevSmoothedProgress = smoothedProgress;

        renderFrame(smoothedProgress, velocity);
      }
      rafId = requestAnimationFrame(tick);
    };

    if (window.innerWidth >= 768) {
      readScrollProgress();
      smoothedProgress = targetScrollProgress;
      renderFrame(smoothedProgress, 0);
    }
    rafId = requestAnimationFrame(tick);

    // Mobile vertical scroll active-step tracker (< 768px)
    let mobileObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      mobileObserver = new IntersectionObserver(
        (entries) => {
          if (window.innerWidth >= 768) return;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const stepAttr = Number(entry.target.getAttribute("data-step"));
              if (stepAttr >= 1 && stepAttr <= 3 && stepAttr !== activeStepRef.current) {
                activeStepRef.current = stepAttr;
                setActiveStep(stepAttr);
              }
            }
          }
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
      );
      mobileStepRefs.current.forEach((el) => {
        if (el) mobileObserver?.observe(el);
      });
    }

    // Keyboard navigation
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        scrollToStep(Math.min(3, activeStepRef.current + 1));
      } else if (e.key === "ArrowLeft") {
        scrollToStep(Math.max(1, activeStepRef.current - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (mobileObserver) mobileObserver.disconnect();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [scrollToStep]);

  return (
    <section
      ref={scrollSectionRef}
      id="how-to-book-journey"
      className="relative w-full bg-[#FAF8F5] select-none py-12 md:py-0 md:h-[210vh]"
      aria-label="How to Book an Acting Driver in Chennai Interactive Journey"
    >
      {/* ==================== MOBILE VIEW (< 768px): CLEAN VERTICAL TIMELINE ==================== */}
      <div className="md:hidden relative max-w-xl mx-auto px-4">
        <header className="text-center space-y-2 mb-7">
          <span className="block text-xs font-bold tracking-wider uppercase text-[#EA580C]">
            {badge}
          </span>

          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
            {heading}
          </h2>

          <p className="text-xs text-[#475569] leading-relaxed">
            {subtitle}
          </p>

          {/* Compact Single-Line Step Selector Pills */}
          <div className="pt-1">
            <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-xl border border-slate-200/90 shadow-xs">
              {mergedSteps.map((step) => {
                const isActive = activeStep === step.num;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => scrollToStep(step.num)}
                    className={`py-2 px-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? "bg-[#0F172A] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    {step.mobileTab}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Vertical Dotted Road & Full-Width Cards */}
        <div className="relative pl-10 space-y-5">
          {/* Vertical Road Line */}
          <div
            className="absolute left-[18px] top-6 bottom-6 w-1 rounded-full bg-slate-200 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="w-full bg-gradient-to-b from-[#F59E0B] via-[#EA580C] to-[#D97706] transition-all duration-500"
              style={{ height: `${activeStep === 1 ? 20 : activeStep === 2 ? 60 : 100}%` }}
            />
          </div>

          {mergedSteps.map((step) => {
            const isCurrent = activeStep === step.num;
            const isPassed = activeStep >= step.num;
            return (
              <article
                key={step.num}
                data-step={step.num}
                ref={(el) => {
                  mobileStepRefs.current[step.num - 1] = el;
                }}
                onClick={() => scrollToStep(step.num)}
                className={`relative rounded-2xl bg-white p-4 sm:p-5 transition-all duration-300 text-left cursor-pointer ${
                  isCurrent
                    ? "border-2 border-amber-400 shadow-[0_14px_30px_-12px_rgba(245,158,11,0.28)]"
                    : "border border-slate-200/90 shadow-xs"
                }`}
              >
                {/* Left Vertical Road Checkpoint Pin */}
                <div
                  className={`absolute -left-10 top-5 w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xs shadow-sm transition-all duration-300 border-[3px] ${
                    isCurrent
                      ? "bg-[#EA580C] text-white border-amber-200 ring-4 ring-amber-400/20"
                      : isPassed
                      ? "bg-[#EA580C] text-white border-amber-400"
                      : "bg-slate-400 text-white border-slate-200"
                  }`}
                >
                  {step.num}
                </div>

                {/* Card Content */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <span
                      className={`block text-[11px] font-bold uppercase tracking-wider ${
                        isCurrent ? "text-[#EA580C]" : "text-slate-500"
                      }`}
                    >
                      {step.eyebrow}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 block">
                      {step.sublabel}
                    </span>
                  </div>

                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0F172A] text-white text-[10px] font-bold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                      <span>Active</span>
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-[#0F172A] mb-1.5 leading-snug">
                  {step.title}
                </h3>

                <p className="text-xs text-[#475569] leading-relaxed">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      {/* ==================== DESKTOP/TABLET VIEW (>= 768px): STICKY HORIZONTAL ROAD STAGE ==================== */}
      <div className="hidden md:flex sticky top-0 h-screen w-full overflow-hidden flex-col justify-between pt-24 pb-12">
        {/* Ambient Decorative Background Glows */}
        <div
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[300px] rounded-full bg-gradient-to-r from-amber-200/35 via-orange-100/30 to-amber-200/35 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-1/4 w-[520px] h-[240px] rounded-full bg-amber-100/40 blur-3xl"
          aria-hidden="true"
        />

        {/* TOP HEADER & INTERACTIVE STEP CONTROLS */}
        <header className="relative z-30 max-w-6xl mx-auto w-full px-6 text-center shrink-0">
          <span className="block text-xs font-bold tracking-wider uppercase text-[#EA580C] mb-1.5">
            {badge}
          </span>

          <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
            {heading}
          </h2>

          <p className="mt-1.5 text-sm lg:text-base text-[#475569] leading-relaxed max-w-2xl mx-auto">
            {subtitle}
          </p>

          {/* Clickable Step Jump Pills */}
          <div className="mt-3.5 inline-flex items-center justify-center gap-2 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200/90 shadow-sm">
            {mergedSteps.map((step) => (
              <button
                key={step.num}
                type="button"
                onClick={() => scrollToStep(step.num)}
                className={`px-4 py-1.5 rounded-xl text-[13px] font-semibold whitespace-nowrap transition-all duration-200 ${
                  activeStep === step.num
                    ? "bg-[#0F172A] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {step.desktopTab}
              </button>
            ))}
          </div>
        </header>

        {/* HORIZONTAL PANNING WORLD TRACK */}
        <div className="relative flex-1 w-full flex items-center overflow-hidden my-1">
          <div
            ref={horizontalTrackRef}
            className="relative w-[2250px] sm:w-[2400px] lg:w-[2520px] h-[460px] sm:h-[490px] shrink-0 will-change-transform select-none"
          >
            {/* CONTINUOUS CURVED DOTTED TRAVEL ROAD & ANIMATED SEDAN SVG */}
            <svg
              className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
              viewBox="0 0 2520 500"
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                {/* Soft road shadow */}
                <filter id="roadElevation" x="-5%" y="-20%" width="110%" height="150%">
                  <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#0F172A" floodOpacity="0.07" />
                </filter>

                {/* Amber to Orange Route Gradient */}
                <linearGradient id="amberRouteGradient" x1="260" y1="0" x2="2260" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#EA580C" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>

                {/* Metallic Sedan Chassis Gradient */}
                <linearGradient id="sedanChassisGrad" x1="-38" y1="-16" x2="38" y2="12" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="55%" stopColor="#0F172A" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>

                {/* Headlight Warm Cone Gradient */}
                <linearGradient id="headlightBeam" x1="34" y1="0" x2="105" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Chennai Horizon Landmarks */}
              <g opacity="0.24" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                {/* Marina Beach & Palm near Step 1 */}
                <path d="M180 340 Q230 332 280 340 T380 340" />
                <path d="M225 335 Q230 312 223 292 M223 292 Q210 289 203 297 M223 292 Q236 288 243 296 M223 292 Q214 280 206 283 M223 292 Q232 280 240 283" />
                {/* Mid-route Chennai Central Clock Tower */}
                <path d="M1235 162 V126 L1250 110 L1265 126 V162 M1243 136 H1257 M1243 148 H1257" />
                <circle cx="1250" cy="125" r="3" />
                {/* Destination Residential Villa near Step 3 */}
                <path d="M2290 295 V268 L2312 250 L2334 268 V295 H2290 Z M2306 295 V278 H2318 V295" />
              </g>

              {/* 1. Road Outer Shoulder */}
              <path
                d="M 280 355 C 620 355, 860 185, 1260 185 C 1660 185, 1900 325, 2240 325"
                stroke="#E2E8F0"
                strokeWidth="38"
                strokeLinecap="round"
                filter="url(#roadElevation)"
              />

              {/* 2. Crisp White Road Surface */}
              <path
                ref={roadPathRef}
                d="M 280 355 C 620 355, 860 185, 1260 185 C 1660 185, 1900 325, 2240 325"
                stroke="#FFFFFF"
                strokeWidth="28"
                strokeLinecap="round"
              />

              {/* 3. Base Inactive Dotted Centerline */}
              <path
                d="M 280 355 C 620 355, 860 185, 1260 185 C 1660 185, 1900 325, 2240 325"
                stroke="#CBD5E1"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="9 13"
              />

              {/* 4. Illuminated Active Dotted Centerline */}
              <path
                ref={activeDotsPathRef}
                d="M 280 355 C 620 355, 860 185, 1260 185 C 1660 185, 1900 325, 2240 325"
                stroke="url(#amberRouteGradient)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="0 9999"
              />

              {/* CHECKPOINT 1 PIN (x=360, y=354) */}
              <g transform="translate(360, 354)">
                <circle
                  ref={(el) => {
                    pinPulseRefs.current[0] = el;
                  }}
                  r="28"
                  fill="#F59E0B"
                  opacity="0.28"
                >
                  <animate attributeName="r" values="20;34;20" dur="2.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.34;0.04;0.34" dur="2.2s" repeatCount="indefinite" />
                </circle>
                <circle
                  ref={(el) => {
                    pinRingRefs.current[0] = el;
                  }}
                  r="21"
                  fill="#FFFFFF"
                  stroke="#F59E0B"
                  strokeWidth="3.5"
                />
                <circle
                  ref={(el) => {
                    pinCoreRefs.current[0] = el;
                  }}
                  r="14"
                  fill="#EA580C"
                />
                <text x="0" y="5" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="13">
                  1
                </text>
              </g>

              {/* CHECKPOINT 2 PIN (x=1260, y=185) */}
              <g transform="translate(1260, 185)">
                <circle
                  ref={(el) => {
                    pinPulseRefs.current[1] = el;
                  }}
                  r="28"
                  fill="#F59E0B"
                  opacity="0"
                >
                  <animate attributeName="r" values="20;34;20" dur="2.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.34;0.04;0.34" dur="2.2s" repeatCount="indefinite" />
                </circle>
                <circle
                  ref={(el) => {
                    pinRingRefs.current[1] = el;
                  }}
                  r="21"
                  fill="#FFFFFF"
                  stroke="#CBD5E1"
                  strokeWidth="3.5"
                />
                <circle
                  ref={(el) => {
                    pinCoreRefs.current[1] = el;
                  }}
                  r="14"
                  fill="#94A3B8"
                />
                <text x="0" y="5" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="13">
                  2
                </text>
              </g>

              {/* CHECKPOINT 3 PIN (x=2160, y=324) */}
              <g transform="translate(2160, 324)">
                <circle
                  ref={(el) => {
                    pinPulseRefs.current[2] = el;
                  }}
                  r="28"
                  fill="#F59E0B"
                  opacity="0"
                >
                  <animate attributeName="r" values="20;34;20" dur="2.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.34;0.04;0.34" dur="2.2s" repeatCount="indefinite" />
                </circle>
                <circle
                  ref={(el) => {
                    pinRingRefs.current[2] = el;
                  }}
                  r="21"
                  fill="#FFFFFF"
                  stroke="#CBD5E1"
                  strokeWidth="3.5"
                />
                <circle
                  ref={(el) => {
                    pinCoreRefs.current[2] = el;
                  }}
                  r="14"
                  fill="#94A3B8"
                />
                <text x="0" y="5" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="13">
                  3
                </text>
              </g>

              {/* DETAILED SEDAN CAR */}
              <g ref={sedanCarRef} transform="translate(360, 330)">
                {/* Headlight Warm Glow Cone */}
                <polygon points="36,-5 104,-20 104,10" fill="url(#headlightBeam)" />

                {/* Ground Shadow */}
                <ellipse cx="0" cy="13" rx="38" ry="5" fill="#0F172A" opacity="0.24" />

                {/* Floating Company Name Badge above Car */}
                <g transform="translate(0, -30)">
                  <rect
                    x="-47"
                    y="-12"
                    width="94"
                    height="22"
                    rx="11"
                    fill="#0F172A"
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                    strokeOpacity="0.85"
                  />
                  <polygon points="-4,10 4,10 0,14.5" fill="#0F172A" />
                  <circle cx="-32" cy="-1" r="3" fill="#22C55E" />
                  <text
                    x="6"
                    y="2.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontWeight="800"
                    fontSize="10"
                    letterSpacing="0.04em"
                  >
                    Key<tspan fill="#F59E0B">2</tspan>Drive
                  </text>
                </g>

                {/* Sedan Body Silhouette */}
                <path
                  d="M -37 5 C -37 0, -33 -4, -27 -5 L -16 -15 C -11 -18, 9 -18, 16 -14 L 28 -5 C 35 -4, 39 0, 39 6 C 39 10, 35 11, 30 11 L -30 11 C -34 11, -37 9, -37 5 Z"
                  fill="url(#sedanChassisGrad)"
                />
                {/* Amber Racing Stripe */}
                <path d="M -30 2.5 L 30 2.5" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />

                {/* Tinted Cabin Windows */}
                <path d="M -13 -5 L -7 -13.5 C -4 -14.8, 5 -14.8, 9 -13.5 L 17 -5 Z" fill="#E0F2FE" opacity="0.94" />
                {/* B-Pillar */}
                <line x1="1.5" y1="-14.5" x2="1.5" y2="-5" stroke="#0F172A" strokeWidth="2.2" />

                {/* Headlights & Taillights */}
                <rect x="33" y="-2.5" width="5" height="4" rx="1.8" fill="#FEF08A" />
                <rect x="-37" y="-2.5" width="4" height="4" rx="1.8" fill="#EF4444" />

                {/* Rear Wheel with Rotating Spokes */}
                <g ref={wheelRearRef} transform="translate(-21, 11)">
                  <circle r="7.5" fill="#0F172A" />
                  <circle r="3.8" fill="#E2E8F0" />
                  <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#0F172A" strokeWidth="1.3" />
                  <line x1="0" y1="-3.5" x2="0" y2="3.5" stroke="#0F172A" strokeWidth="1.3" />
                </g>

                {/* Front Wheel with Rotating Spokes */}
                <g ref={wheelFrontRef} transform="translate(22, 11)">
                  <circle r="7.5" fill="#0F172A" />
                  <circle r="3.8" fill="#E2E8F0" />
                  <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#0F172A" strokeWidth="1.3" />
                  <line x1="0" y1="-3.5" x2="0" y2="3.5" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              </g>
            </svg>

            {/* STAGGERED MILESTONE CARDS */}

            {/* STEP 1 CARD */}
            <article
              ref={(el) => {
                milestoneCardRefs.current[0] = el;
              }}
              onClick={() => scrollToStep(1)}
              style={{ left: "215px", top: "36px", opacity: 1, pointerEvents: "auto", visibility: "visible" }}
              className="cursor-pointer absolute w-[335px] sm:w-[390px] rounded-2xl bg-white p-5 sm:p-6 border-2 border-amber-400 shadow-[0_20px_45px_-15px_rgba(245,158,11,0.25)] transition-shadow duration-300 will-change-transform"
            >
              {/* Connector Stem down to Pin 1 */}
              <div
                className="pointer-events-none absolute -bottom-7 left-[145px] w-0.5 h-7 border-l-2 border-dashed border-amber-400"
                aria-hidden="true"
              />

              <div className="flex items-center gap-3.5 mb-3.5">
                <div
                  ref={(el) => {
                    cardBadgeRefs.current[0] = el;
                  }}
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white font-bold text-base flex items-center justify-center shadow-md shadow-amber-500/25 shrink-0 transition-all duration-300"
                >
                  1
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                    {mergedSteps[0]?.eyebrow}
                  </span>
                  <span className="text-[12px] font-medium text-slate-400 block">
                    {mergedSteps[0]?.sublabel}
                  </span>
                </div>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-2 leading-snug">
                {mergedSteps[0]?.title}
              </h3>

              <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
                {mergedSteps[0]?.description}
              </p>
            </article>

            {/* STEP 2 CARD */}
            <article
              ref={(el) => {
                milestoneCardRefs.current[1] = el;
              }}
              onClick={() => scrollToStep(2)}
              style={{ left: "1065px", top: "232px", opacity: 0, pointerEvents: "none", visibility: "hidden" }}
              className="cursor-pointer absolute w-[335px] sm:w-[390px] rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/90 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.08)] transition-shadow duration-300 will-change-transform"
            >
              {/* Connector Stem up to Pin 2 */}
              <div
                className="pointer-events-none absolute -top-7 left-[195px] w-0.5 h-7 border-l-2 border-dashed border-amber-400/80"
                aria-hidden="true"
              />

              <div className="flex items-center gap-3.5 mb-3.5">
                <div
                  ref={(el) => {
                    cardBadgeRefs.current[1] = el;
                  }}
                  className="w-10 h-10 rounded-xl bg-amber-100 text-[#EA580C] font-bold text-base flex items-center justify-center shrink-0 transition-all duration-300"
                >
                  2
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    {mergedSteps[1]?.eyebrow}
                  </span>
                  <span className="text-[12px] font-medium text-slate-400 block">
                    {mergedSteps[1]?.sublabel}
                  </span>
                </div>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-2 leading-snug">
                {mergedSteps[1]?.title}
              </h3>

              <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
                {mergedSteps[1]?.description}
              </p>
            </article>

            {/* STEP 3 CARD */}
            <article
              ref={(el) => {
                milestoneCardRefs.current[2] = el;
              }}
              onClick={() => scrollToStep(3)}
              style={{ left: "1935px", top: "36px", opacity: 0, pointerEvents: "none", visibility: "hidden" }}
              className="cursor-pointer absolute w-[335px] sm:w-[390px] rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/90 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.08)] transition-shadow duration-300 will-change-transform"
            >
              {/* Connector Stem down to Pin 3 */}
              <div
                className="pointer-events-none absolute -bottom-7 left-[225px] w-0.5 h-7 border-l-2 border-dashed border-amber-400/80"
                aria-hidden="true"
              />

              <div className="flex items-center gap-3.5 mb-3.5">
                <div
                  ref={(el) => {
                    cardBadgeRefs.current[2] = el;
                  }}
                  className="w-10 h-10 rounded-xl bg-amber-100 text-[#EA580C] font-bold text-base flex items-center justify-center shrink-0 transition-all duration-300"
                >
                  3
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    {mergedSteps[2]?.eyebrow}
                  </span>
                  <span className="text-[12px] font-medium text-slate-400 block">
                    {mergedSteps[2]?.sublabel}
                  </span>
                </div>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-2 leading-snug">
                {mergedSteps[2]?.title}
              </h3>

              <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
                {mergedSteps[2]?.description}
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
