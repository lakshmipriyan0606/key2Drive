"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { isUnoptimizedImageSrc } from "@/lib/utils";
import { toast } from "sonner";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  Navigation,
  Map as MapIcon,
} from "lucide-react";
import ButtonMotion from "@/components/ui/ButtonMotion";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { CONTACT_DETAILS } from "@/lib/constants/navigation";
import { fadeUpVariants } from "@/lib/motion/variants";
import { trackAction } from "@/lib/analytics/tracker";
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
} from "@/lib/cms/mapUtils";
import {
  buildWhatsAppHref,
  ContactLocationItem,
  ContactPageContent,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_GLOBAL_CONTENT,
  GlobalBrandContent,
} from "@/lib/cms/pageContentDefaults";
import { useLiveCmsContent } from "@/lib/cms/useLiveCmsContent";

interface ContactPageClientProps {
  content?: ContactPageContent;
  globalContent?: GlobalBrandContent;
}

export default function ContactPageClient({
  content: initialContent = DEFAULT_CONTACT_CONTENT,
  globalContent: initialGlobalContent = DEFAULT_GLOBAL_CONTENT,
}: ContactPageClientProps = {}) {
  const { content, globalContent } = useLiveCmsContent(
    "contact",
    initialContent,
    initialGlobalContent
  );
  const whatsappUrl = buildWhatsAppHref(
    globalContent.whatsappNumber,
    globalContent.whatsappGreeting
  );
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "Acting Driver Booking Enquiry",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<{
    id: string;
    message: string;
    whatsappLink?: string;
  } | null>(null);

  const locationsList: ContactLocationItem[] =
    content.locations && content.locations.length > 0
      ? content.locations
      : [
          {
            id: "hq-default",
            name: `${globalContent.brandName} Dispatch Hub`,
            address: globalContent.addressDisplay,
            city: "Chennai, Tamil Nadu",
            phone: globalContent.phoneDisplay,
            hours: "24 Hours / 7 Days",
            mapQuery: content.mapQuery || globalContent.addressDisplay,
            directionsUrl: content.mapDirectionsUrl || "",
          },
        ];

  const [selectedLocationIdx, setSelectedLocationIdx] = useState<number>(0);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

  const activeLocation = locationsList[selectedLocationIdx] || locationsList[0];
  const usePrimaryEmbedOverride =
    selectedLocationIdx === 0 && Boolean(content.mapEmbedUrl?.trim());
  const activeEmbedUrl = buildGoogleMapsEmbedUrl({
    mapEmbedUrl: usePrimaryEmbedOverride ? content.mapEmbedUrl : undefined,
    mapQuery: activeLocation?.mapQuery || content.mapQuery,
    fallbackAddress: activeLocation?.address || globalContent.addressDisplay,
  });
  const activeDirectionsUrl = buildGoogleMapsDirectionsUrl({
    directionsUrl:
      activeLocation?.directionsUrl ||
      (selectedLocationIdx === 0 ? content.mapDirectionsUrl : ""),
    mapQuery: activeLocation?.mapQuery || content.mapQuery,
    fallbackAddress: activeLocation?.address || globalContent.addressDisplay,
  });

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = "Full name must be at least 2 characters";
    }
    const cleanPhone = formData.phone.replace(/[\s\-\+]/g, "");
    if (!cleanPhone || !/^(?:91)?[6-9]\d{9}$/.test(cleanPhone)) {
      errs.phone = "Enter a valid 10-digit mobile number";
    }
    if (
      !formData.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      errs.email = "Enter a valid email address";
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errs.message = "Message must be at least 10 characters";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.replace(/[\s\-]/g, ""),
          email: formData.email.trim().toLowerCase(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit enquiry.");
      }

      trackAction("submit_enquiry", formData.subject || "Enquiry Submitted");
      toast.success("Enquiry received! Our team will contact you shortly.");
      setSubmittedEnquiry({
        id: data.enquiryId,
        message: data.message,
        whatsappLink: data.whatsappLink,
      });

      setFormData({
        name: "",
        phone: "",
        email: "",
        subject: "Acting Driver Booking Enquiry",
        message: "",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-warm-bg">
      <PageBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <div className="py-8 sm:py-14 flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Split Contact Card matching Reference Design */}
        <div
          className="bg-white rounded-3xl border border-brand-border overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Column: Landmark Background with Contact Channels */}
          <div className="lg:col-span-5 relative text-white p-8 sm:p-12 flex flex-col justify-between overflow-hidden bg-brand-navy min-h-[460px]">
            {/* Background photo (city architecture) */}
            <div className="absolute inset-0 z-0">
              <Image
                src={content.backgroundImage}
                alt={content.backgroundImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                unoptimized={isUnoptimizedImageSrc(content.backgroundImage)}
                className="object-cover object-center opacity-30 mix-blend-luminosity scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/90 to-brand-navy/80" aria-hidden="true" />
            </div>

            {/* Content overlay */}
            <div className="relative z-10 space-y-8">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight text-balance">
                  {content.heroTitle}
                </h1>
                <p className="text-white/80 text-sm">
                  {content.heroSubtitle}
                </p>
              </div>

              {/* 4 Contact Rows matching reference design */}
              <div className="space-y-6 text-sm">
                {/* 1. Phone */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0 text-brand-orange border border-amber-500/30">
                    <Phone className="w-5 h-5 animate-pulse" aria-hidden="true" />
                  </div>
                  <div>
                    <a
                      href={`tel:${globalContent.phoneTel}`}
                      className="font-black text-white hover:text-brand-orange transition-colors text-base block tabular-nums focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-orange rounded"
                      title="Tap to Call Now"
                    >
                      <span>Call Now: </span>
                      <span translate="no">{globalContent.phoneDisplay}</span>
                    </a>
                    <p className="text-xs text-brand-orange/90 font-medium">Click to Call (24/7 Dispatch Desk)</p>
                  </div>
                </div>

                {/* 2. WhatsApp */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366]/20 flex items-center justify-center shrink-0 text-[#25D366] border border-[#25D366]/30">
                    <WhatsAppIcon className="w-5 h-5 fill-current" />
                  </div>
                  <div>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-black text-[#25D366] hover:underline transition-colors text-base block focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 rounded"
                      title="Chat on WhatsApp with Pre-filled Greeting"
                    >
                      WhatsApp
                    </a>
                    <p className="text-xs text-white/70">Click to start with pre-filled greeting</p>
                  </div>
                </div>

                {/* 3. Email */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-brand-orange border border-white/10">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <a
                      href={`mailto:${globalContent.emailDisplay}`}
                      className="font-bold text-white hover:text-brand-orange transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-orange rounded"
                    >
                      {globalContent.emailDisplay}
                    </a>
                    <p className="text-xs text-white/60">Commercial & customer inquiries</p>
                  </div>
                </div>

                {/* 4. Office Address */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-brand-orange border border-white/10">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-bold text-white leading-snug">{globalContent.addressDisplay}</p>
                    <p className="text-xs text-white/60">Operations & dispatch desk</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom notice */}
            <div className="relative z-10 pt-6 border-t border-white/10 mt-6 text-[11px] text-white/70">
              {content.bottomNotice}
            </div>
          </div>

          {/* Right Column: "Send us a Message" Form matching reference design */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            <div className="max-w-lg">
              <h2 className="text-xl sm:text-2xl font-black text-brand-navy tracking-tight mb-6">
                {content.formHeading}
              </h2>

              {submittedEnquiry ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-base text-emerald-900">
                    Message Successfully Sent!
                  </h3>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    Thank you. Your message reference is <b>#{submittedEnquiry.id.slice(0, 8)}</b>.
                    Our concierge team will respond within 30 minutes.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    {submittedEnquiry.whatsappLink && (
                      <a
                        href={submittedEnquiry.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-extrabold shadow-sm transition-[background-color,transform] active:scale-95"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSubmittedEnquiry(null)}
                      className="px-4 py-2.5 rounded-full bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-xs font-bold text-brand-navy">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. Ramesh Kumar…"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "contact-name-error" : undefined}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange text-sm font-medium"
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="text-xs text-red-600 mt-0.5" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-phone" className="block text-xs font-bold text-brand-navy">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="7200132709"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? "contact-phone-error" : undefined}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange text-sm font-medium tabular-nums"
                      />
                      {errors.phone && (
                        <p id="contact-phone-error" className="text-xs text-red-600 mt-0.5" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-xs font-bold text-brand-navy">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        spellCheck={false}
                        placeholder="ramesh@example.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, email: e.target.value }))
                        }
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange text-sm font-medium"
                      />
                      {errors.email && (
                        <p id="contact-email-error" className="text-xs text-red-600 mt-0.5" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="block text-xs font-bold text-brand-navy">
                      Your Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      placeholder="Tell us about your trip requirement, corporate inquiry, or driver preferences…"
                      value={formData.message}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, message: e.target.value }))
                      }
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "contact-message-error" : undefined}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange text-sm font-medium"
                    />
                    {errors.message && (
                      <p id="contact-message-error" className="text-xs text-red-600 mt-0.5" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <ButtonMotion
                      variant="accent"
                      size="lg"
                      type="submit"
                      disabled={isSubmitting}
                      isLoading={isSubmitting}
                      className="w-full justify-center !rounded-xl font-bold shadow-md"
                      rightIcon={<ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />}
                    >
                      {isSubmitting ? "Sending Message…" : "Send Message"}
                    </ButtonMotion>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* SEO-FRIENDLY CLICK-TO-LOAD INTERACTIVE MAP & LOCATIONS */}
        {content.mapEnabled !== false && (
          <section
            aria-labelledby="contact-map-heading"
            className="mt-10 sm:mt-14 space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl text-left">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                  Locations &amp; Map
                </span>
                <h2
                  id="contact-map-heading"
                  className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight text-balance"
                >
                  {content.mapHeading || "Find Key2Drive Dispatch Hub & Service Locations"}
                </h2>
                <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
                  {content.mapSubtitle}
                </p>
              </div>
              {activeDirectionsUrl && (
                <a
                  href={activeDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-navy hover:bg-brand-navy-deep text-white text-xs font-bold shadow-xs transition-colors self-start md:self-auto shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                  <span>Open in Google Maps</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left: Click-to-Load Map Container (Zero initial third-party JS overhead for Core Web Vitals) */}
              <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-brand-border bg-white shadow-sm flex flex-col">
                <div className="relative w-full h-[320px] sm:h-[380px] bg-slate-100">
                  {mapLoaded && activeEmbedUrl ? (
                    <iframe
                      key={activeEmbedUrl}
                      title={`${activeLocation?.name || globalContent.brandName} Location Map`}
                      src={activeEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-brand-navy via-brand-navy-deep to-slate-900 text-white">
                      <Image
                        src={content.backgroundImage}
                        alt={
                          activeLocation
                            ? `${activeLocation.name} - ${activeLocation.address}`
                            : content.backgroundImageAlt
                        }
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        loading="lazy"
                        unoptimized={isUnoptimizedImageSrc(content.backgroundImage)}
                        className="object-cover object-center opacity-20"
                      />
                      <div className="relative z-10 max-w-md space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-brand-orange/20 border border-brand-orange/40 text-brand-orange flex items-center justify-center mx-auto">
                          <MapIcon className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-lg sm:text-xl font-extrabold text-white">
                            {activeLocation?.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                            {activeLocation?.address}
                          </p>
                          {activeLocation?.city && (
                            <p className="text-xs font-semibold text-amber-300">
                              {activeLocation.city}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                          {activeEmbedUrl && (
                            <button
                              type="button"
                              onClick={() => setMapLoaded(true)}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-orange hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Load Interactive Map</span>
                            </button>
                          )}
                          {activeDirectionsUrl && (
                            <a
                              href={activeDirectionsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold transition-colors"
                            >
                              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Get Directions</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Crawlable Active Location Footer Strip */}
                <div className="p-4 sm:px-6 bg-brand-warm-bg/70 border-t border-brand-border flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-brand-navy font-semibold">
                    <MapPin className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                    <span>{activeLocation?.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary-text">
                    {activeLocation?.hours && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                        <span>{activeLocation.hours}</span>
                      </span>
                    )}
                    {activeDirectionsUrl && (
                      <a
                        href={activeDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-brand-orange hover:underline inline-flex items-center gap-1"
                      >
                        <span>Directions</span>
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Dynamic Locations List & Service Area Coverage */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  {locationsList.map((loc, idx) => {
                    const isSelected = idx === selectedLocationIdx;
                    const locDirections = buildGoogleMapsDirectionsUrl({
                      directionsUrl: loc.directionsUrl,
                      mapQuery: loc.mapQuery,
                      fallbackAddress: loc.address,
                    });
                    const locPhone = loc.phone || globalContent.phoneDisplay;
                    return (
                      <div
                        key={loc.id || `${loc.name}-${idx}`}
                        className={`p-5 rounded-2xl border bg-white transition-all text-left space-y-2.5 ${
                          isSelected
                            ? "border-brand-orange shadow-sm"
                            : "border-brand-border hover:border-brand-orange/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-extrabold text-sm sm:text-base text-brand-navy">
                              {loc.name}
                            </h3>
                            {loc.city && (
                              <span className="text-[11px] font-semibold text-brand-orange block">
                                {loc.city}
                              </span>
                            )}
                          </div>
                          {loc.hours && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
                              {loc.hours}
                            </span>
                          )}
                        </div>

                        <address className="not-italic text-xs text-secondary-text leading-relaxed">
                          {loc.address}
                        </address>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-brand-border/50 text-xs">
                          <a
                            href={`tel:${locPhone.replace(/[^+\d]/g, "")}`}
                            className="inline-flex items-center gap-1.5 font-bold text-brand-navy hover:text-brand-orange tabular-nums"
                          >
                            <Phone className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                            <span>{locPhone}</span>
                          </a>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLocationIdx(idx);
                                setMapLoaded(true);
                              }}
                              className="font-bold text-brand-navy hover:text-brand-orange cursor-pointer"
                            >
                              View on Map
                            </button>
                            {locDirections && (
                              <a
                                href={locDirections}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-bold text-brand-orange hover:underline inline-flex items-center gap-0.5"
                              >
                                <span>Directions</span>
                                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Crawlable Local Coverage Card */}
                {content.serviceAreasList && content.serviceAreasList.length > 0 && (
                  <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-xs space-y-3 text-left">
                    <div className="space-y-1">
                      <h3 className="text-sm font-extrabold text-brand-navy">
                        {content.areasHeading}
                      </h3>
                      <p className="text-xs text-secondary-text leading-relaxed">
                        {content.areasNote}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {content.serviceAreasList.map((area, i) => (
                        <span
                          key={`${area}-${i}`}
                          className="px-2.5 py-1 rounded-full bg-brand-warm-bg border border-brand-border text-[11px] font-semibold text-brand-navy"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
        </div>
      </div>
    </div>
  );
}
