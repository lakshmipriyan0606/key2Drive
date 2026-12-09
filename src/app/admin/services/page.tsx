"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAdminRole } from "../AdminLayoutClient";
import {
  Layers,
  Plus,
  Edit3,
  Trash2,
  Search,
  Check,
  X,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Car,
  Tag,
  ArrowRight,
  ExternalLink,
  Upload,
  Image as ImageIcon,
  Copy,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  Globe,
  HelpCircle,
  MapPin,
  Phone,
  MessageSquare,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Smartphone,
  Tablet,
  Monitor,
  ChevronRight,
  Settings,
  FileText,
  Compass,
  Plane,
  UserCheck,
  Building2,
  HeartPulse,
  ShoppingBag,
  Briefcase,
  Users,
  Award,
  Bold,
  Italic,
  List,
  Heading,
  Sliders,
  CheckSquare,
  Square,
  GripVertical,
  Share2,
} from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

const CATEGORIES = [
  "Hourly & Daily",
  "Airport Transfers",
  "Outstation Trips",
  "Monthly Retainer",
  "Corporate Fleet",
];

const PRESET_ICONS = [
  { name: "ShieldCheck", label: "Verification", icon: ShieldCheck },
  { name: "Clock", label: "24/7 Time", icon: Clock },
  { name: "CheckCircle2", label: "Checkmark", icon: CheckCircle2 },
  { name: "Car", label: "Vehicle", icon: Car },
  { name: "Plane", label: "Airport", icon: Plane },
  { name: "Compass", label: "Outstation", icon: Compass },
  { name: "UserCheck", label: "Driver", icon: UserCheck },
  { name: "Building2", label: "Corporate", icon: Building2 },
  { name: "HeartPulse", label: "Medical", icon: HeartPulse },
  { name: "ShoppingBag", label: "Shopping", icon: ShoppingBag },
  { name: "Briefcase", label: "Business", icon: Briefcase },
  { name: "Users", label: "Family", icon: Users },
  { name: "Award", label: "Premium", icon: Award },
];

const IMAGE_PRESETS = [
  { label: "Personal Driver (Indian)", url: "/images/chauffeur-indian.jpg" },
  { label: "Airport Tariff", url: "/images/tariff-airport-indian.jpg" },
  { label: "Outstation Tariff", url: "/images/tariff-outstation-indian.jpg" },
  { label: "Sedan Car Driving", url: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800&auto=format&fit=crop" },
  { label: "Highway Trip", url: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop" },
  { label: "Airport Flight / Travel", url: "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?q=80&w=800&auto=format&fit=crop" },
];

const CHENNAI_SUGGESTED_LOCALITIES = [
  "Tambaram",
  "Velachery",
  "Adyar",
  "Anna Nagar",
  "T. Nagar",
  "OMR (Thoraipakkam)",
  "Sholinganallur",
  "Porur",
  "Guindy",
  "Nungambakkam",
  "Alwarpet",
  "Besant Nagar",
  "Chromepet",
  "Pallavaram",
  "Medavakkam",
  "Perungudi",
  "Siruseri IT Park",
  "Vanagaram",
];

export default function AdminServicesManagementPage() {
  const router = useRouter();
  const { isReadOnly } = useAdminRole();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  // Modal editor state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [activeTab, setActiveTab] = useState<string>("basic");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [currentId, setCurrentId] = useState<string | null>(null);

  // 1. Basic Service Details
  const [title, setTitle] = useState<string>("");
  const [slug, setSlug] = useState<string>("");
  const [category, setCategory] = useState<string>("Hourly & Daily");
  const [shortDescription, setShortDescription] = useState<string>("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("PUBLISHED");
  const [isFeatured, setIsFeatured] = useState<boolean>(false);
  const [sortOrder, setSortOrder] = useState<number>(0);

  // 2. Service Hero Section
  const [heroBreadcrumb, setHeroBreadcrumb] = useState<string>("Home > Services");
  const [heroShowBreadcrumb, setHeroShowBreadcrumb] = useState<boolean>(true);
  const [heroEyebrow, setHeroEyebrow] = useState<string>("City Driving On Demand");
  const [heroHeading, setHeroHeading] = useState<string>("");
  const [heroDescription, setHeroDescription] = useState<string>("");
  const [heroDesktopImage, setHeroDesktopImage] = useState<string>("/images/chauffeur-indian.jpg");
  const [heroMobileImage, setHeroMobileImage] = useState<string>("/images/chauffeur-indian.jpg");
  const [heroImageAlt, setHeroImageAlt] = useState<string>("");
  const [heroImageAlignment, setHeroImageAlignment] = useState<string>("right");
  const [heroBgStyle, setHeroBgStyle] = useState<string>("navy");
  const [heroPrimaryCtaText, setHeroPrimaryCtaText] = useState<string>("Book Driver Now");
  const [heroPrimaryCtaLink, setHeroPrimaryCtaLink] = useState<string>("/book");
  const [heroShowCall, setHeroShowCall] = useState<boolean>(true);
  const [heroPhone, setHeroPhone] = useState<string>("+91 72001 32709");
  const [heroShowWhatsapp, setHeroShowWhatsapp] = useState<boolean>(true);
  const [heroWhatsapp, setHeroWhatsapp] = useState<string>("+91 72001 32709");

  // 3. Service Description Section
  const [descHeading, setDescHeading] = useState<string>("About This Service");
  const [descMain, setDescMain] = useState<string>("");
  const [descAdditional, setDescAdditional] = useState<string>("");
  const [descImageUrl, setDescImageUrl] = useState<string>("");
  const [descImageAlt, setDescImageAlt] = useState<string>("");
  const [showDescPreview, setShowDescPreview] = useState<boolean>(false);

  // 4. Service Features Section
  const [featuresHeading, setFeaturesHeading] = useState<string>("Why Chennai Chooses Key2Drive");
  const [featuresList, setFeaturesList] = useState<Array<{ title: string; description: string; icon: string }>>([]);

  // 5. Benefits Section
  const [benefitsHeading, setBenefitsHeading] = useState<string>("When to Hire an Acting Driver in Chennai");
  const [benefitsList, setBenefitsList] = useState<Array<{ title: string; description: string; icon: string }>>([]);

  // 6. Service Coverage Section
  const [coverageHeading, setCoverageHeading] = useState<string>("Service Coverage in Chennai");
  const [coverageDesc, setCoverageDesc] = useState<string>("Stationed across all major Chennai suburban and IT clusters.");
  const [coverageCity, setCoverageCity] = useState<string>("Chennai");
  const [coverageState, setCoverageState] = useState<string>("Tamil Nadu");
  const [localitiesList, setLocalitiesList] = useState<string[]>([]);
  const [newLocalityInput, setNewLocalityInput] = useState<string>("");
  const [coverageVisible, setCoverageVisible] = useState<boolean>(true);

  // 7. FAQ Section
  const [faqsHeading, setFaqsHeading] = useState<string>("Frequently Asked Questions");
  const [faqsList, setFaqsList] = useState<Array<{ question: string; answer: string; isEnabled: boolean }>>([]);

  // 8. Related Services Section
  const [relatedHeading, setRelatedHeading] = useState<string>("Related Car Driver Services in Chennai");
  const [relatedIds, setRelatedIds] = useState<string[]>([]);

  // 9. Final Booking CTA Section
  const [ctaHeading, setCtaHeading] = useState<string>("Need a Professional Acting Driver in Chennai Today?");
  const [ctaDesc, setCtaDesc] = useState<string>("Doorstep driver arrival across Chennai in under 60 minutes. Book online or speak with our dispatch desk right now.");
  const [ctaShowBooking, setCtaShowBooking] = useState<boolean>(true);
  const [ctaBookingLabel, setCtaBookingLabel] = useState<string>("Book Driver Online");
  const [ctaBookingUrl, setCtaBookingUrl] = useState<string>("/book");
  const [ctaShowCall, setCtaShowCall] = useState<boolean>(true);
  const [ctaPhone, setCtaPhone] = useState<string>("+91 72001 32709");
  const [ctaShowWhatsapp, setCtaShowWhatsapp] = useState<boolean>(true);
  const [ctaWhatsapp, setCtaWhatsapp] = useState<string>("+91 72001 32709");
  const [ctaWhatsappMessage, setCtaWhatsappMessage] = useState<string>("");
  const [ctaBgStyle, setCtaBgStyle] = useState<string>("navy");

  // 10. SEO Settings
  const [seoTitle, setSeoTitle] = useState<string>("");
  const [seoDesc, setSeoDesc] = useState<string>("");
  const [focusKeyword, setFocusKeyword] = useState<string>("");
  const [secondaryKeywords, setSecondaryKeywords] = useState<string>("");
  const [canonicalUrl, setCanonicalUrl] = useState<string>("");
  const [ogTitle, setOgTitle] = useState<string>("");
  const [ogDesc, setOgDesc] = useState<string>("");
  const [ogImage, setOgImage] = useState<string>("/images/chauffeur-indian.jpg");
  const [ogImageAlt, setOgImageAlt] = useState<string>("");
  const [robotsIndex, setRobotsIndex] = useState<boolean>(true);
  const [robotsFollow, setRobotsFollow] = useState<boolean>(true);
  const [schemaType, setSchemaType] = useState<string>("Service");

  // 11. Page Display Settings
  const [showHero, setShowHero] = useState<boolean>(true);
  const [showDescription, setShowDescription] = useState<boolean>(true);
  const [showFeatures, setShowFeatures] = useState<boolean>(true);
  const [showBenefits, setShowBenefits] = useState<boolean>(true);
  const [showCoverage, setShowCoverage] = useState<boolean>(true);
  const [showFaq, setShowFaq] = useState<boolean>(true);
  const [showRelatedServices, setShowRelatedServices] = useState<boolean>(true);
  const [showFinalCta, setShowFinalCta] = useState<boolean>(true);
  const [sectionOrder, setSectionOrder] = useState<string[]>([
    "hero",
    "description",
    "features",
    "benefits",
    "coverage",
    "faq",
    "related",
    "cta",
  ]);

  // Image Upload helper
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadTargetField, setUploadTargetField] = useState<"desktop" | "mobile" | "desc" | "seo">("desktop");

  // Multi-device Preview Modal
  const [previewModalOpen, setPreviewModalOpen] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile" | "serp">("desktop");

  // Delete Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [serviceToDelete, setServiceToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Duplicating loading state
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/services?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.services)) {
        setServices(data.services);
      } else {
        toast.error(data.error || "Failed to load services");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error fetching services");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openCreateModal = () => {
    setModalMode("create");
    setCurrentId(null);
    setActiveTab("basic");

    // Reset 1. Basic Details
    setTitle("");
    setSlug("");
    setCategory("Hourly & Daily");
    setShortDescription("");
    setStatus("PUBLISHED");
    setIsFeatured(false);
    setSortOrder(services.length + 1);

    // Reset 2. Hero Section
    setHeroBreadcrumb("Home > Services");
    setHeroShowBreadcrumb(true);
    setHeroEyebrow("City Driving On Demand");
    setHeroHeading("");
    setHeroDescription("");
    setHeroDesktopImage("/images/chauffeur-indian.jpg");
    setHeroMobileImage("/images/chauffeur-indian.jpg");
    setHeroImageAlt("");
    setHeroImageAlignment("right");
    setHeroBgStyle("navy");
    setHeroPrimaryCtaText("Book Driver Now");
    setHeroPrimaryCtaLink("/book");
    setHeroShowCall(true);
    setHeroPhone("+91 72001 32709");
    setHeroShowWhatsapp(true);
    setHeroWhatsapp("+91 72001 32709");

    // Reset 3. Description Section
    setDescHeading("About This Service");
    setDescMain("");
    setDescAdditional("");
    setDescImageUrl("");
    setDescImageAlt("");
    setShowDescPreview(false);

    // Reset 4. Features Section
    setFeaturesHeading("Why Chennai Chooses Key2Drive");
    setFeaturesList([
      { title: "100% Background Verified", description: "RTO license and criminal record background checks verified.", icon: "ShieldCheck" },
      { title: "Zero Surge Guarantee", description: "Flat transparent rates regardless of rain, traffic, or late hours.", icon: "CheckCircle2" },
      { title: "24/7 Doorstep Arrival", description: "Drivers dispatched to your doorstep across Chennai in 60 minutes.", icon: "Clock" },
      { title: "Manual, Automatic & EV", description: "Experienced in hatchbacks, luxury sedans, SUVs, and electric vehicles.", icon: "Car" },
    ]);

    // Reset 5. Benefits Section
    setBenefitsHeading("When to Hire an Acting Driver in Chennai");
    setBenefitsList([
      { title: "Shopping & City Errands", description: "Doorstep drop & pickup without parking hassles at T. Nagar or Phoenix Mall.", icon: "ShoppingBag" },
      { title: "Hospital & Medical Visits", description: "Safe transit for elderly parents and patients visiting Apollo or MIOT.", icon: "HeartPulse" },
      { title: "Evening Dinners & Late Parties", description: "Enjoy late nights knowing a sober driver drives your personal car home safely.", icon: "CheckCircle2" },
    ]);

    // Reset 6. Coverage Section
    setCoverageHeading("Service Coverage in Chennai");
    setCoverageDesc("Stationed across all major Chennai suburban and IT clusters.");
    setCoverageCity("Chennai");
    setCoverageState("Tamil Nadu");
    setLocalitiesList(["Tambaram", "Velachery", "Adyar", "Anna Nagar", "T. Nagar", "OMR (Thoraipakkam)", "Porur", "Guindy"]);
    setCoverageVisible(true);

    // Reset 7. FAQ Section
    setFaqsHeading("Frequently Asked Questions");
    setFaqsList([
      { question: "How do I book an acting driver in Chennai?", answer: "Book online via our website or call/WhatsApp our dispatch desk with your pickup location, car model, and time.", isEnabled: true },
      { question: "Can I extend my booking duration?", answer: "Yes, you can extend your booking on-the-go by informing your driver or contacting our dispatch desk.", isEnabled: true },
      { question: "Are your drivers experienced with automatic cars?", answer: "Yes, all our verified drivers are skilled in driving manual, automatic, hybrid, and EV vehicles.", isEnabled: true },
    ]);

    // Reset 8. Related Services
    setRelatedHeading("Related Car Driver Services in Chennai");
    setRelatedIds([]);

    // Reset 9. Final CTA
    setCtaHeading("Need a Professional Acting Driver in Chennai Today?");
    setCtaDesc("Doorstep driver arrival across Chennai in under 60 minutes. Book online or speak with our dispatch desk right now.");
    setCtaShowBooking(true);
    setCtaBookingLabel("Book Driver Online");
    setCtaBookingUrl("/book");
    setCtaShowCall(true);
    setCtaPhone("+91 72001 32709");
    setCtaShowWhatsapp(true);
    setCtaWhatsapp("+91 72001 32709");
    setCtaWhatsappMessage("Hello Key2Drive! I would like to book an acting driver.");
    setCtaBgStyle("navy");

    // Reset 10. SEO Settings
    setSeoTitle("");
    setSeoDesc("");
    setFocusKeyword("");
    setSecondaryKeywords("");
    setCanonicalUrl("");
    setOgTitle("");
    setOgDesc("");
    setOgImage("/images/chauffeur-indian.jpg");
    setOgImageAlt("");
    setRobotsIndex(true);
    setRobotsFollow(true);
    setSchemaType("Service");

    // Reset 11. Page Display Settings
    setShowHero(true);
    setShowDescription(true);
    setShowFeatures(true);
    setShowBenefits(true);
    setShowCoverage(true);
    setShowFaq(true);
    setShowRelatedServices(true);
    setShowFinalCta(true);
    setSectionOrder([
      "hero",
      "description",
      "features",
      "benefits",
      "coverage",
      "faq",
      "related",
      "cta",
    ]);

    setIsModalOpen(true);
  };

  const openEditModal = (service: any) => {
    setModalMode("edit");
    setCurrentId(service.id);
    setActiveTab("basic");

    // 1. Basic Details
    setTitle(service.title || "");
    setSlug(service.slug || "");
    setCategory(service.category || "Hourly & Daily");
    setShortDescription(service.shortDescription || service.description || "");
    setStatus(service.status || (service.isActive ? "PUBLISHED" : "DRAFT"));
    setIsFeatured(Boolean(service.isFeatured));
    setSortOrder(service.sortOrder || 0);

    // Parse pageSettings if present
    const ps = service.pageSettings || {};
    const ds = ps.displaySettings || {};
    const heroPs = ps.hero || {};
    const descPs = ps.description || {};
    const featPs = ps.features || {};
    const benePs = ps.benefits || {};
    const covPs = ps.coverage || {};
    const faqPs = ps.faqs || {};
    const relPs = ps.related || {};
    const ctaPs = ps.cta || {};

    // 2. Hero Section
    const hero = service.hero || {};
    setHeroBreadcrumb(heroPs.breadcrumb || "Home > Services");
    setHeroShowBreadcrumb(heroPs.showBreadcrumb !== false);
    setHeroEyebrow(hero.eyebrow || "City Driving On Demand");
    setHeroHeading(hero.heading || service.title || "");
    setHeroDescription(hero.description || hero.subtitle || service.tagline || service.shortDescription || "");
    setHeroDesktopImage(hero.desktopImageUrl || service.imageUrl || "/images/chauffeur-indian.jpg");
    setHeroMobileImage(hero.mobileImageUrl || service.imageUrl || "/images/chauffeur-indian.jpg");
    setHeroImageAlt(hero.imageAlt || service.title || "");
    setHeroImageAlignment(hero.imageAlignment || "right");
    setHeroBgStyle(hero.bgStyle || "navy");
    setHeroPrimaryCtaText(hero.primaryCtaText || "Book Driver Now");
    setHeroPrimaryCtaLink(hero.primaryCtaLink || "/book");
    setHeroShowCall(heroPs.showCall !== false && hero.showCtas !== false);
    setHeroPhone(hero.phone || "+91 72001 32709");
    setHeroShowWhatsapp(heroPs.showWhatsapp !== false && hero.showCtas !== false);
    setHeroWhatsapp(hero.whatsapp || "+91 72001 32709");

    // 3. Service Description Section
    setDescHeading(descPs.heading || `About ${service.title}`);
    setDescMain(descPs.mainDescription || service.fullDescription || service.shortDescription || service.description || "");
    setDescAdditional(descPs.additionalDescription || "");
    setDescImageUrl(descPs.imageUrl || "");
    setDescImageAlt(descPs.imageAlt || "");
    setShowDescPreview(false);

    // 4. Features Section
    setFeaturesHeading(featPs.heading || "What to Expect");
    if (Array.isArray(service.featuresList) && service.featuresList.length > 0) {
      setFeaturesList(
        service.featuresList.map((f: any) =>
          typeof f === "string"
            ? { title: f, description: "", icon: "CheckCircle2" }
            : {
                title: f.title || "Feature",
                description: f.description || "",
                icon: f.icon || "CheckCircle2",
              }
        )
      );
    } else {
      setFeaturesList([
        { title: "100% Background Verified", description: "Police verified & certified.", icon: "ShieldCheck" },
        { title: "Zero Surge Guarantee", description: "No peak price multipliers.", icon: "CheckCircle2" },
      ]);
    }

    // 5. Benefits Section
    setBenefitsHeading(benePs.heading || `When to Hire for ${service.title}`);
    if (Array.isArray(service.benefitsList) && service.benefitsList.length > 0) {
      setBenefitsList(service.benefitsList.map((b: any) => ({
        title: b.title || "Benefit",
        description: b.description || "",
        icon: b.icon || "CheckCircle2",
      })));
    } else {
      setBenefitsList([]);
    }

    // 6. Coverage Section
    const cov = service.coverage || {};
    setCoverageHeading(cov.heading || covPs.heading || "Service Coverage in Chennai");
    setCoverageDesc(cov.description || covPs.description || "Stationed across major Chennai clusters.");
    setCoverageCity(cov.city || covPs.city || "Chennai");
    setCoverageState(cov.state || "Tamil Nadu");
    setCoverageVisible(cov.isVisible !== false);

    let locs: string[] = [];
    if (cov.localities) {
      try {
        locs = JSON.parse(cov.localities);
      } catch {
        locs = cov.localities.split(",").map((s: string) => s.trim());
      }
    }
    setLocalitiesList(locs);

    // 7. FAQ Section
    setFaqsHeading(faqPs.heading || "Frequently Asked Questions");
    if (Array.isArray(service.faqs) && service.faqs.length > 0) {
      setFaqsList(service.faqs.map((faq: any) => ({
        question: faq.question || "",
        answer: faq.answer || "",
        isEnabled: faq.isEnabled !== false,
      })));
    } else {
      setFaqsList([]);
    }

    // 8. Related Services
    setRelatedHeading(relPs.heading || "Related Car Driver Services in Chennai");
    if (Array.isArray(service.relatedServices)) {
      setRelatedIds(service.relatedServices.map((rs: any) => rs.relatedId).filter(Boolean));
    } else {
      setRelatedIds([]);
    }

    // 9. Final Booking CTA
    const cta = service.cta || {};
    setCtaHeading(ctaPs.heading || "Need a Professional Acting Driver in Chennai Today?");
    setCtaDesc(ctaPs.description || "Doorstep driver arrival across Chennai in under 60 minutes. Book online or speak with our dispatch desk right now.");
    setCtaShowBooking(cta.showBooking !== false);
    setCtaBookingLabel(cta.bookingLabel || "Book Driver Online");
    setCtaBookingUrl(cta.bookingUrl || "/book");
    setCtaShowCall(cta.showCall !== false);
    setCtaPhone(cta.phone || "+91 72001 32709");
    setCtaShowWhatsapp(cta.showWhatsapp !== false);
    setCtaWhatsapp(cta.whatsapp || "+91 72001 32709");
    setCtaWhatsappMessage(cta.whatsappMessage || `Hello Key2Drive! I would like to book ${service.title}.`);
    setCtaBgStyle(ctaPs.bgStyle || hero.bgStyle || "navy");

    // 10. SEO Settings
    const seo = service.seo || {};
    setSeoTitle(seo.metaTitle || `${service.title} | Key2Drive`);
    setSeoDesc(seo.metaDescription || service.shortDescription || "");
    setFocusKeyword(seo.focusKeyword || "");
    setSecondaryKeywords(seo.secondaryKeywords || "");
    setCanonicalUrl(seo.canonicalUrl || `https://www.key2drivers.in/services/${service.slug}`);
    setOgTitle(seo.ogTitle || seo.metaTitle || service.title || "");
    setOgDesc(seo.ogDescription || seo.metaDescription || "");
    setOgImage(seo.ogImageUrl || service.imageUrl || "/images/chauffeur-indian.jpg");
    setOgImageAlt(seo.imageAlt || service.title || "");
    setRobotsIndex(seo.robotsIndex !== false);
    setRobotsFollow(seo.robotsFollow !== false);
    setSchemaType(seo.schemaType || "Service");

    // 11. Page Display Settings
    setShowHero(ds.showHero !== false);
    setShowDescription(ds.showDescription !== false);
    setShowFeatures(ds.showFeatures !== false);
    setShowBenefits(ds.showBenefits !== false);
    setShowCoverage(ds.showCoverage !== false);
    setShowFaq(ds.showFaq !== false);
    setShowRelatedServices(ds.showRelatedServices !== false);
    setShowFinalCta(ds.showFinalCta !== false);
    setSectionOrder(ds.sectionOrder || [
      "hero",
      "description",
      "features",
      "benefits",
      "coverage",
      "faq",
      "related",
      "cta",
    ]);

    setIsModalOpen(true);
  };

  // Auto-slugify on title change in create mode
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (modalMode === "create") {
      const autoSlug = val
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      setSlug(autoSlug);
      if (!heroHeading) setHeroHeading(val);
      if (!seoTitle) setSeoTitle(`${val} | Key2Drive`);
      if (!descHeading) setDescHeading(`About ${val} in Chennai`);
    }
  };

  // Image file upload handler
  const triggerImageUpload = (target: "desktop" | "mobile" | "desc" | "seo") => {
    setUploadTargetField(target);
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        if (uploadTargetField === "desktop") setHeroDesktopImage(data.url);
        if (uploadTargetField === "mobile") setHeroMobileImage(data.url);
        if (uploadTargetField === "desc") setDescImageUrl(data.url);
        if (uploadTargetField === "seo") setOgImage(data.url);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error(data.error || "Failed to upload image");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during image upload");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Rich Text Editor formatting helpers
  const handleRichTextInsert = (field: "main" | "additional", prefix: string, suffix: string = "") => {
    if (field === "main") {
      setDescMain((prev) => `${prev}\n${prefix}Text${suffix}`);
    } else {
      setDescAdditional((prev) => `${prev}\n${prefix}Text${suffix}`);
    }
  };

  // Reorder FAQs
  const handleReorderFaq = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= faqsList.length) return;
    const newList = [...faqsList];
    const [moved] = newList.splice(index, 1);
    newList.splice(targetIndex, 0, moved);
    setFaqsList(newList);
  };

  // Reorder Sections
  const handleReorderSection = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sectionOrder.length) return;
    const newOrder = [...sectionOrder];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);
    setSectionOrder(newOrder);
  };

  // Save Service (Draft or Published)
  const handleSave = async (targetStatus: "DRAFT" | "PUBLISHED") => {
    if (!title.trim()) {
      toast.error("Service Name is required");
      setActiveTab("basic");
      return;
    }
    if (!slug.trim()) {
      toast.error("Service Slug is required");
      setActiveTab("basic");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        category,
        shortDescription: shortDescription.trim(),
        fullDescription: descMain.trim(),
        description: shortDescription.trim() || descMain.trim(),
        tagline: (heroDescription || shortDescription).trim(),
        status: targetStatus,
        isFeatured,
        sortOrder: Number(sortOrder) || 0,
        imageUrl: heroDesktopImage,
        hero: {
          eyebrow: heroEyebrow,
          heading: heroHeading || title,
          subtitle: heroDescription || shortDescription,
          description: heroDescription || shortDescription,
          desktopImageUrl: heroDesktopImage,
          mobileImageUrl: heroMobileImage,
          imageAlt: heroImageAlt || title,
          imageAlignment: heroImageAlignment,
          bgStyle: heroBgStyle,
          primaryCtaText: heroPrimaryCtaText,
          primaryCtaLink: heroPrimaryCtaLink,
          phone: heroPhone,
          whatsapp: heroWhatsapp,
          showCtas: heroShowCall || heroShowWhatsapp,
        },
        featuresList: featuresList.map((f, i) => ({ ...f, sortOrder: i })),
        benefitsList: benefitsList.map((b, i) => ({ ...b, sortOrder: i })),
        coverage: {
          heading: coverageHeading,
          description: coverageDesc,
          city: coverageCity,
          state: coverageState,
          localities: localitiesList,
          isVisible: coverageVisible,
        },
        faqs: faqsList.map((faq, i) => ({ ...faq, sortOrder: i })),
        relatedServiceIds: relatedIds,
        seo: {
          metaTitle: seoTitle || `${title} | Key2Drive`,
          metaDescription: seoDesc || shortDescription,
          focusKeyword,
          secondaryKeywords,
          canonicalUrl: canonicalUrl || `https://www.key2drivers.in/services/${slug}`,
          ogTitle: ogTitle || seoTitle || title,
          ogDescription: ogDesc || seoDesc || shortDescription,
          ogImageUrl: ogImage,
          imageAlt: ogImageAlt || title,
          robotsIndex,
          robotsFollow,
          schemaType,
        },
        cta: {
          bookingLabel: ctaBookingLabel,
          bookingUrl: ctaBookingUrl,
          phone: ctaPhone,
          whatsapp: ctaWhatsapp,
          whatsappMessage: ctaWhatsappMessage,
          showBooking: ctaShowBooking,
          showCall: ctaShowCall,
          showWhatsapp: ctaShowWhatsapp,
        },
        pageSettings: {
          displaySettings: {
            showHero,
            showDescription,
            showFeatures,
            showBenefits,
            showCoverage,
            showFaq,
            showRelatedServices,
            showFinalCta,
            sectionOrder,
          },
          hero: {
            breadcrumb: heroBreadcrumb,
            showBreadcrumb: heroShowBreadcrumb,
            showCall: heroShowCall,
            showWhatsapp: heroShowWhatsapp,
          },
          description: {
            heading: descHeading,
            mainDescription: descMain,
            additionalDescription: descAdditional,
            imageUrl: descImageUrl,
            imageAlt: descImageAlt,
          },
          features: {
            heading: featuresHeading,
          },
          benefits: {
            heading: benefitsHeading,
          },
          coverage: {
            heading: coverageHeading,
            description: coverageDesc,
            city: coverageCity,
          },
          faqs: {
            heading: faqsHeading,
          },
          related: {
            heading: relatedHeading,
          },
          cta: {
            heading: ctaHeading,
            description: ctaDesc,
            bgStyle: ctaBgStyle,
          },
        },
      };

      const endpoint = modalMode === "create" ? "/api/admin/services" : `/api/admin/services/${currentId}`;
      const method = modalMode === "create" ? "POST" : "PUT";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(
          targetStatus === "PUBLISHED"
            ? "Service published successfully!"
            : "Service draft saved successfully!"
        );
        setIsModalOpen(false);
        fetchServices();
      } else {
        toast.error(data.error || "Failed to save service");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while saving service");
    } finally {
      setSubmitting(false);
    }
  };

  // Duplicate service
  const handleDuplicate = async (service: any) => {
    try {
      setDuplicatingId(service.id);
      const res = await fetch(`/api/admin/services/${service.id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Duplicated "${service.title}" as Draft!`);
        fetchServices();
      } else {
        toast.error(data.error || "Failed to duplicate service");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during service duplication");
    } finally {
      setDuplicatingId(null);
    }
  };

  // Delete service
  const handleDelete = async () => {
    if (!serviceToDelete) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/admin/services/${serviceToDelete.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        const deletedId = serviceToDelete.id;
        setServices((prev) => prev.filter((s) => s.id !== deletedId));
        toast.success(`Deleted "${serviceToDelete.title}"`);
        setDeleteModalOpen(false);
        setServiceToDelete(null);
        await fetchServices();
        router.refresh();
      } else {
        toast.error(data.error || "Failed to delete service");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during service deletion");
    } finally {
      setDeleting(false);
    }
  };

  // Instant toggle publish status
  const handleToggleStatus = async (service: any) => {
    const nextStatus = service.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, isActive: nextStatus === "PUBLISHED" }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Service marked as ${nextStatus}`);
        setServices((prev) =>
          prev.map((s) => (s.id === service.id ? { ...s, status: nextStatus, isActive: nextStatus === "PUBLISHED" } : s))
        );
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  // Filtered services list
  const filteredServices = services.filter((s) => {
    const matchQuery =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = categoryFilter === "all" || s.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && s.status === "PUBLISHED") ||
      (statusFilter === "draft" && s.status === "DRAFT");
    return matchQuery && matchCat && matchStatus;
  });

  const getSectionLabel = (secKey: string) => {
    switch (secKey) {
      case "hero":
        return "2. Hero Section";
      case "description":
        return "3. Service Description";
      case "features":
        return "4. Service Features";
      case "benefits":
        return "5. Benefits & Use Cases";
      case "coverage":
        return "6. Service Coverage";
      case "faq":
        return "7. FAQ Section";
      case "related":
        return "8. Related Services";
      case "cta":
        return "9. Final Booking CTA";
      default:
        return secKey;
    }
  };

  const isSectionVisible = (secKey: string) => {
    switch (secKey) {
      case "hero":
        return showHero;
      case "description":
        return showDescription;
      case "features":
        return showFeatures;
      case "benefits":
        return showBenefits;
      case "coverage":
        return showCoverage;
      case "faq":
        return showFaq;
      case "related":
        return showRelatedServices;
      case "cta":
        return showFinalCta;
      default:
        return true;
    }
  };

  const toggleSectionVisible = (secKey: string) => {
    switch (secKey) {
      case "hero":
        setShowHero(!showHero);
        break;
      case "description":
        setShowDescription(!showDescription);
        break;
      case "features":
        setShowFeatures(!showFeatures);
        break;
      case "benefits":
        setShowBenefits(!showBenefits);
        break;
      case "coverage":
        setShowCoverage(!showCoverage);
        break;
      case "faq":
        setShowFaq(!showFaq);
        break;
      case "related":
        setShowRelatedServices(!showRelatedServices);
        break;
      case "cta":
        setShowFinalCta(!showFinalCta);
        break;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans pb-16 text-slate-800">
      {/* Hidden File Input for image uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* TOP HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-orange uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>Key2Drive CMS Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#11243D]">
            Manage Services
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure dynamic service detail pages, hero imagery, descriptions, features, contact CTAs, and SEO metadata.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setRefreshing(true);
              fetchServices();
            }}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {!isReadOnly && (
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F28C00] hover:bg-[#e08200] text-white text-xs font-bold shadow-md transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Service</span>
            </button>
          )}
        </div>
      </div>

      {/* SUMMARY STATS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Services</span>
          <div className="text-2xl font-black text-[#11243D] mt-1">{services.length}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Published</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {services.filter((s) => s.status === "PUBLISHED").length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Drafts</span>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {services.filter((s) => s.status === "DRAFT").length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Categories</span>
          <div className="text-2xl font-black text-[#11243D] mt-1">{CATEGORIES.length}</div>
        </div>
      </div>

      {/* SEARCH & FILTERS BAR */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, slug or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#F28C00] bg-slate-50 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status filters */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                statusFilter === "all" ? "bg-white text-[#11243D] shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter("published")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                statusFilter === "published" ? "bg-emerald-600 text-white shadow-2xs" : "text-slate-600 hover:text-emerald-700"
              }`}
            >
              Published
            </button>
            <button
              onClick={() => setStatusFilter("draft")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                statusFilter === "draft" ? "bg-amber-500 text-slate-950 shadow-2xs" : "text-slate-600 hover:text-amber-700"
              }`}
            >
              Drafts
            </button>
          </div>

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#F28C00]"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SERVICES TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-[#F28C00]" />
            <span>Loading services from database...</span>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-sm space-y-2">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
            <p className="font-semibold text-slate-700">No services found matching filters</p>
            <p className="text-xs text-slate-400">Try adjusting your search query or create a new service.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Service</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Slug</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Sections</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredServices.map((service) => {
                  const isPublished = service.status === "PUBLISHED";
                  return (
                    <tr key={service.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={service.imageUrl || "/images/chauffeur-indian.jpg"}
                              alt={service.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                              <span>{service.title}</span>
                              {service.isFeatured && (
                                <span className="px-1.5 py-0.5 rounded-sm bg-amber-100 text-amber-800 text-[10px] font-bold">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="text-slate-400 text-[11px] truncate max-w-xs">
                              {service.shortDescription || service.description || "No description set"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-semibold text-slate-600">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200">
                          {service.category}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-mono text-slate-500 text-[11px]">
                        /services/{service.slug}
                      </td>

                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleToggleStatus(service)}
                          disabled={isReadOnly}
                          title={isReadOnly ? "Read-only Admin" : "Click to toggle publish status"}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-transform active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${
                            isPublished
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isPublished ? "bg-emerald-600" : "bg-amber-500"
                            }`}
                          />
                          <span>{service.status}</span>
                        </button>
                      </td>

                      <td className="py-4 px-4 text-center text-slate-400 text-[11px]">
                        <span title="Features & FAQs configured">
                          {service.featuresList?.length || 0} feats · {service.faqs?.length || 0} faqs
                        </span>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Live / Preview Link */}
                          <Link
                            href={isPublished ? `/services/${service.slug}` : `/services/${service.slug}?preview=true`}
                            target="_blank"
                            title={isPublished ? "View live public page" : "Preview draft"}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>

                          {!isReadOnly && (
                            <>
                              {/* Duplicate */}
                              <button
                                onClick={() => handleDuplicate(service)}
                                disabled={duplicatingId === service.id}
                                title="Duplicate service as Draft"
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                              >
                                <Copy className={`w-3.5 h-3.5 ${duplicatingId === service.id ? "animate-spin" : ""}`} />
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => openEditModal(service)}
                                title="Edit full service content"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#11243D] text-white font-bold hover:bg-[#1a385f] transition-colors"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit</span>
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => {
                                  setServiceToDelete(service);
                                  setDeleteModalOpen(true);
                                }}
                                title="Delete service"
                                className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* ADD / EDIT SERVICE CONFIGURATION MODAL (FULL 11 SECTIONS) */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-[#FAF9F6] border border-slate-300 rounded-3xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden text-slate-800">
            {/* STICKY TOP MODAL BAR */}
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-brand-orange">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-[#11243D]">
                      {modalMode === "create" ? "Add New Service" : `Edit: ${title || "Service"}`}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    All changes update database models dynamically.
                  </p>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSave("DRAFT")}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors shadow-2xs"
                >
                  Save Draft
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSave("PUBLISHED")}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#F28C00] hover:bg-[#e08200] text-white text-xs font-bold shadow-md transition-transform active:scale-95"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? "Publishing..." : "Publish Service"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* MODAL BODY WITH 11 CONFIGURABLE TABS */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-50">
              {/* SIDEBAR TABS NAVIGATION (Synced with live frontend sections) */}
              <div className="w-full md:w-64 bg-white border-r border-slate-200 p-3 shrink-0 overflow-y-auto flex md:flex-col gap-1 text-xs">
                {[
                  { id: "basic", label: "1. Basic Details", icon: Tag, desc: "Title, slug, category, status" },
                  { id: "hero", label: "2. Hero & Images", icon: Sparkles, desc: "H1, subtitle, images, CTAs" },
                  { id: "description", label: "3. Service Description", icon: FileText, desc: "About card & supporting photo" },
                  { id: "features", label: "4. Service Features", icon: ShieldCheck, desc: "Checklist & card highlights" },
                  // [HIDDEN SECTIONS - Uncomment to re-enable once rendered on live website]
                  // { id: "benefits", label: "5. Benefits & Use Cases", icon: CheckCircle2, desc: "Shopping, medical, events" },
                  // { id: "coverage", label: "6. Service Coverage", icon: MapPin, desc: "Localities, city, state" },
                  // { id: "faqs", label: "7. FAQ Section", icon: HelpCircle, desc: "Questions & answers accordion" },
                  // { id: "related", label: "8. Related Services", icon: Layers, desc: "Cross-linking other services" },
                  { id: "cta", label: "5. Contact CTAs & Banner", icon: Phone, desc: "Bottom Call & WhatsApp strip" },
                  { id: "seo", label: "6. SEO Settings", icon: Globe, desc: "Meta tags, keywords, SERP card" },
                  // [HIDDEN SECTION - Uncomment to re-enable once rendered on live website]
                  // { id: "display", label: "11. Page Display Settings", icon: Sliders, desc: "Visibility & section ordering" },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl text-left transition-all ${
                        isActive
                          ? "bg-[#11243D] text-white shadow-xs"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${isActive ? "text-[#F28C00]" : "text-slate-400"}`} />
                      <div className="truncate">
                        <div className="font-bold truncate">{tab.label}</div>
                        <div className={`text-[10px] truncate ${isActive ? "text-slate-300" : "text-slate-400"}`}>
                          {tab.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* TAB CONTENT AREA */}
              <div className="flex-1 p-6 overflow-y-auto bg-[#FAF9F6]">
                {/* ============================================================== */}
                {/* 1. BASIC SERVICE DETAILS */}
                {/* ============================================================== */}
                {activeTab === "basic" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3">
                      <h3 className="text-lg font-bold text-[#11243D]">1. Basic Service Details</h3>
                      <p className="text-xs text-slate-500">
                        Primary identifying properties for Key2Drive services in Chennai.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Service Name */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">
                          Service Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => handleTitleChange(e.target.value)}
                          placeholder="e.g. Hourly Acting Driver in Chennai"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#F28C00] bg-white font-semibold"
                        />
                      </div>

                      {/* Service Slug */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Service Slug <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value.toLowerCase().trim())}
                            placeholder="hourly-driver-chennai"
                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 font-mono bg-white"
                          />
                        </div>
                        <p className="text-[10px] text-slate-400">URL: /services/{slug || "slug"}</p>
                      </div>

                      {/* Service Category */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Service Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Service Status */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Service Status</label>
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setStatus("PUBLISHED")}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                              status === "PUBLISHED"
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-white border border-slate-300 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            Published
                          </button>
                          <button
                            type="button"
                            onClick={() => setStatus("DRAFT")}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                              status === "DRAFT"
                                ? "bg-amber-500 text-slate-950 shadow-xs"
                                : "bg-white border border-slate-300 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            Draft
                          </button>
                        </div>
                      </div>

                      {/* Featured & Sort Order */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Display Order</label>
                        <input
                          type="number"
                          value={sortOrder}
                          onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* Short Description */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">Short Description</label>
                        <textarea
                          rows={3}
                          value={shortDescription}
                          onChange={(e) => setShortDescription(e.target.value)}
                          placeholder="Brief 1-2 sentence overview shown in cards, hero preview, and search snippets..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                        <div className="text-[10px] text-slate-400 text-right">
                          {shortDescription.length} characters (ideal: 120 - 180)
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* 2. SERVICE HERO SECTION */}
                {/* ============================================================== */}
                {activeTab === "hero" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">2. Hero &amp; Images</h3>
                        <p className="text-xs text-slate-500">
                          Customize H1 heading, hero subtitle, primary/mobile images, and Call/WhatsApp actions.
                        </p>
                      </div>
                      {/* [HIDDEN - Hero is always enabled on live page. Uncomment to re-enable toggle] */}
                      {false && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 font-semibold">Hero Enabled:</span>
                          <input
                            type="checkbox"
                            checked={showHero}
                            onChange={(e) => setShowHero(e.target.checked)}
                            className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* [HIDDEN HERO FIELDS - Breadcrumb, Eyebrow & Bg Style are fixed on live website. Change false && to re-enable] */}
                      {false && (
                        <>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Breadcrumb Text</label>
                            <input
                              type="text"
                              value={heroBreadcrumb}
                              onChange={(e) => setHeroBreadcrumb(e.target.value)}
                              placeholder="Home > Services > Hourly Driver"
                              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                            />
                          </div>

                          <div className="space-y-1.5 flex flex-col justify-end">
                            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pb-2">
                              <input
                                type="checkbox"
                                checked={heroShowBreadcrumb}
                                onChange={(e) => setHeroShowBreadcrumb(e.target.checked)}
                                className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                              />
                              <span>Show Breadcrumb on Frontend</span>
                            </label>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Hero Eyebrow Text</label>
                            <input
                              type="text"
                              value={heroEyebrow}
                              onChange={(e) => setHeroEyebrow(e.target.value)}
                              placeholder="e.g. City Driving On Demand"
                              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Hero Background Style</label>
                            <select
                              value={heroBgStyle}
                              onChange={(e) => setHeroBgStyle(e.target.value)}
                              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                            >
                              <option value="navy">Navy Deep (#11243D)</option>
                              <option value="warm">Warm Dark Slate (#0F172A)</option>
                              <option value="gradient">Navy Royal Gradient</option>
                            </select>
                          </div>
                        </>
                      )}

                      {/* Hero Heading H1 */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">Hero Heading (H1)</label>
                        <input
                          type="text"
                          value={heroHeading}
                          onChange={(e) => setHeroHeading(e.target.value)}
                          placeholder="e.g. Hourly Acting Driver in Chennai"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      {/* Hero Subtitle / Description */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">Hero Subtitle / Description</label>
                        <textarea
                          rows={3}
                          value={heroDescription}
                          onChange={(e) => setHeroDescription(e.target.value)}
                          placeholder="Compelling opening paragraph shown right below the H1 heading..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* Desktop Hero Image */}
                      <div className="space-y-1.5 p-3 rounded-2xl bg-white border border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">Desktop Hero Image</label>
                          <button
                            type="button"
                            onClick={() => triggerImageUpload("desktop")}
                            disabled={uploadingImage}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange hover:underline"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Upload File</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={heroDesktopImage}
                          onChange={(e) => setHeroDesktopImage(e.target.value)}
                          placeholder="/images/chauffeur-indian.jpg"
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 font-mono"
                        />
                        {/* Preset quick selector */}
                        <div className="flex items-center gap-1 overflow-x-auto py-1">
                          {IMAGE_PRESETS.map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => setHeroDesktopImage(p.url)}
                              className="text-[10px] px-2 py-0.5 rounded-sm bg-slate-100 hover:bg-slate-200 text-slate-600 shrink-0"
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                        {heroDesktopImage && (
                          <div className="w-full h-24 rounded-lg overflow-hidden relative border border-slate-200 mt-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={heroDesktopImage} alt="Desktop Hero" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>

                      {/* Mobile Hero Image */}
                      <div className="space-y-1.5 p-3 rounded-2xl bg-white border border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">Mobile Hero Image</label>
                          <button
                            type="button"
                            onClick={() => triggerImageUpload("mobile")}
                            disabled={uploadingImage}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange hover:underline"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Upload File</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={heroMobileImage}
                          onChange={(e) => setHeroMobileImage(e.target.value)}
                          placeholder="/images/chauffeur-indian.jpg"
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 font-mono"
                        />
                        {heroMobileImage && (
                          <div className="w-full h-24 rounded-lg overflow-hidden relative border border-slate-200 mt-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={heroMobileImage} alt="Mobile Hero" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>

                      {/* Image Alt Text */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">Hero Image Alt Text</label>
                        <input
                          type="text"
                          value={heroImageAlt}
                          onChange={(e) => setHeroImageAlt(e.target.value)}
                          placeholder="e.g. Professional Acting Driver in Chennai Key2Drive"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* [HIDDEN HERO FIELDS - Alignment & Book Now button are not shown on live service pages. Change false && to re-enable] */}
                      {false && (
                        <>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Image Alignment</label>
                            <select
                              value={heroImageAlignment}
                              onChange={(e) => setHeroImageAlignment(e.target.value)}
                              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                            >
                              <option value="right">Right Side (Standard)</option>
                              <option value="left">Left Side</option>
                              <option value="center">Centered</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Book Now Button Text</label>
                            <input
                              type="text"
                              value={heroPrimaryCtaText}
                              onChange={(e) => setHeroPrimaryCtaText(e.target.value)}
                              placeholder="Book Driver Now"
                              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Book Now Button Link</label>
                            <input
                              type="text"
                              value={heroPrimaryCtaLink}
                              onChange={(e) => setHeroPrimaryCtaLink(e.target.value)}
                              placeholder="/book"
                              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white font-mono"
                            />
                          </div>
                        </>
                      )}

                      {/* Call Now Button */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">Call Now Button</label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={heroShowCall}
                              onChange={(e) => setHeroShowCall(e.target.checked)}
                              className="accent-[#F28C00] rounded-sm cursor-pointer"
                            />
                            <span>Enable Call</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          value={heroPhone}
                          onChange={(e) => setHeroPhone(e.target.value)}
                          placeholder="+91 72001 32709"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* WhatsApp Button */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">WhatsApp Button</label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={heroShowWhatsapp}
                              onChange={(e) => setHeroShowWhatsapp(e.target.checked)}
                              className="accent-[#F28C00] rounded-sm cursor-pointer"
                            />
                            <span>Enable WhatsApp</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          value={heroWhatsapp}
                          onChange={(e) => setHeroWhatsapp(e.target.value)}
                          placeholder="+91 72001 32709"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* 3. SERVICE DESCRIPTION SECTION */}
                {/* ============================================================== */}
                {activeTab === "description" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">3. Service Description Section</h3>
                        <p className="text-xs text-slate-500">
                          Configure comprehensive service descriptions and optional supporting visual.
                        </p>
                      </div>
                      {/* [HIDDEN - Description section is always enabled on live page] */}
                      {false && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 font-semibold">Description Enabled:</span>
                          <input
                            type="checkbox"
                            checked={showDescription}
                            onChange={(e) => setShowDescription(e.target.checked)}
                            className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      {/* Section Heading */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Section Heading</label>
                        <input
                          type="text"
                          value={descHeading}
                          onChange={(e) => setDescHeading(e.target.value)}
                          placeholder="e.g. About Hourly Acting Driver in Chennai"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      {/* Main Description with Rich Text Toolbar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">Main Description</label>
                          {/* Rich text helpers toolbar */}
                          <div className="inline-flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-lg">
                            <button
                              type="button"
                              onClick={() => handleRichTextInsert("main", "**", "**")}
                              title="Bold"
                              className="p-1 hover:bg-slate-100 rounded-sm text-slate-700"
                            >
                              <Bold className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRichTextInsert("main", "*", "*")}
                              title="Italic"
                              className="p-1 hover:bg-slate-100 rounded-sm text-slate-700"
                            >
                              <Italic className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRichTextInsert("main", "### ")}
                              title="Heading"
                              className="p-1 hover:bg-slate-100 rounded-sm text-slate-700"
                            >
                              <Heading className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRichTextInsert("main", "• ")}
                              title="Bullet List"
                              className="p-1 hover:bg-slate-100 rounded-sm text-slate-700"
                            >
                              <List className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowDescPreview(!showDescPreview)}
                              className="text-[10px] px-2 py-0.5 rounded-sm bg-slate-100 text-slate-600 font-bold ml-1"
                            >
                              {showDescPreview ? "Hide Preview" : "Preview"}
                            </button>
                          </div>
                        </div>

                        <textarea
                          rows={6}
                          value={descMain}
                          onChange={(e) => setDescMain(e.target.value)}
                          placeholder="Provide an in-depth explanation of how this service works, vehicle compatibility, driver protocols, and reliability standards..."
                          className="w-full p-3.5 text-xs rounded-xl border border-slate-300 bg-white font-sans leading-relaxed"
                        />
                      </div>

                      {/* Additional Description */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Additional Description (Secondary)</label>
                        <textarea
                          rows={4}
                          value={descAdditional}
                          onChange={(e) => setDescAdditional(e.target.value)}
                          placeholder="Supplementary notes, safety measures, night driving guidelines, or transmission guidelines..."
                          className="w-full p-3.5 text-xs rounded-xl border border-slate-300 bg-white font-sans leading-relaxed"
                        />
                      </div>

                      {/* Supporting Image */}
                      <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">Supporting Image (Optional)</label>
                          <button
                            type="button"
                            onClick={() => triggerImageUpload("desc")}
                            disabled={uploadingImage}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange hover:underline"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Upload Image</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={descImageUrl}
                          onChange={(e) => setDescImageUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/... or /images/..."
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 font-mono"
                        />
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-600">Supporting Image Alt Text</label>
                          <input
                            type="text"
                            value={descImageAlt}
                            onChange={(e) => setDescImageAlt(e.target.value)}
                            placeholder="e.g. Verified Driver in Chennai Key2Drive"
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        {descImageUrl && (
                          <div className="w-full h-32 rounded-xl overflow-hidden relative border border-slate-200 mt-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={descImageUrl} alt={descImageAlt || "Supporting"} className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* 4. SERVICE FEATURES SECTION */}
                {/* ============================================================== */}
                {activeTab === "features" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">4. Service Features &amp; Highlights</h3>
                        <p className="text-xs text-slate-500">
                          Synced to the &ldquo;What to Expect&rdquo; checklist on detail pages and highlights on service cards.
                        </p>
                      </div>
                      {/* [HIDDEN - Features checklist is always enabled on live page] */}
                      {false && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 font-semibold">Features Enabled:</span>
                          <input
                            type="checkbox"
                            checked={showFeatures}
                            onChange={(e) => setShowFeatures(e.target.checked)}
                            className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      {/* Section Heading */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Section Heading</label>
                        <input
                          type="text"
                          value={featuresHeading}
                          onChange={(e) => setFeaturesHeading(e.target.value)}
                          placeholder="Why Chennai Chooses Key2Drive"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      {/* Repeatable Features List */}
                      <div className="space-y-3">
                        {featuresList.map((feature, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                                Feature #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => setFeaturesList((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-xs text-red-500 hover:text-red-700 font-bold inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="space-y-1 md:col-span-2">
                                <label className="text-[11px] font-bold text-slate-600">Feature Title</label>
                                <input
                                  type="text"
                                  value={feature.title}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFeaturesList((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                                    );
                                  }}
                                  placeholder="e.g. 100% Background Verified"
                                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-600">Feature Icon</label>
                                <select
                                  value={feature.icon}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFeaturesList((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, icon: val } : item))
                                    );
                                  }}
                                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                >
                                  {PRESET_ICONS.map((p) => (
                                    <option key={p.name} value={p.name}>
                                      {p.label} ({p.name})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1 md:col-span-3">
                                <label className="text-[11px] font-bold text-slate-600">Feature Description</label>
                                <input
                                  type="text"
                                  value={feature.description}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFeaturesList((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, description: val } : item))
                                    );
                                  }}
                                  placeholder="Brief explanation of this feature assurance..."
                                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                />
                              </div>
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() =>
                            setFeaturesList((prev) => [
                              ...prev,
                              { title: "", description: "", icon: "CheckCircle2" },
                            ])
                          }
                          className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#F28C00] text-slate-600 hover:text-brand-orange text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 bg-white"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add New Feature</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* [HIDDEN SECTIONS: 5. BENEFITS, 6. COVERAGE, 7. FAQS, 8. RELATED] */}
                {/* Not rendered on the live customer website. Remove `false && (` wrapper and uncomment sidebar tabs to re-enable. */}
                {/* ============================================================== */}
                {false && (
                  <>
                {activeTab === "benefits" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">5. Benefits Section (Use Cases)</h3>
                        <p className="text-xs text-slate-500">
                          Specific scenarios when customers need this driver service (e.g. Shopping, Hospital visits, Night parties).
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-semibold">Benefits Enabled:</span>
                        <input
                          type="checkbox"
                          checked={showBenefits}
                          onChange={(e) => setShowBenefits(e.target.checked)}
                          className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Section Heading */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Section Heading</label>
                        <input
                          type="text"
                          value={benefitsHeading}
                          onChange={(e) => setBenefitsHeading(e.target.value)}
                          placeholder="When to Hire an Acting Driver in Chennai"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      {/* Repeatable Benefits List */}
                      <div className="space-y-3">
                        {benefitsList.map((benefit, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                                Benefit #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => setBenefitsList((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-xs text-red-500 hover:text-red-700 font-bold inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="space-y-1 md:col-span-2">
                                <label className="text-[11px] font-bold text-slate-600">Benefit Title</label>
                                <input
                                  type="text"
                                  value={benefit.title}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBenefitsList((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                                    );
                                  }}
                                  placeholder="e.g. Shopping & City Errands"
                                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-600">Benefit Icon</label>
                                <select
                                  value={benefit.icon}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBenefitsList((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, icon: val } : item))
                                    );
                                  }}
                                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                >
                                  {PRESET_ICONS.map((p) => (
                                    <option key={p.name} value={p.name}>
                                      {p.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1 md:col-span-3">
                                <label className="text-[11px] font-bold text-slate-600">Benefit Description</label>
                                <input
                                  type="text"
                                  value={benefit.description}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBenefitsList((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, description: val } : item))
                                    );
                                  }}
                                  placeholder="Why this scenario is ideal for customers..."
                                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                />
                              </div>
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() =>
                            setBenefitsList((prev) => [
                              ...prev,
                              { title: "", description: "", icon: "CheckCircle2" },
                            ])
                          }
                          className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#F28C00] text-slate-600 hover:text-brand-orange text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 bg-white"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add New Benefit</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* 6. SERVICE COVERAGE SECTION */}
                {/* ============================================================== */}
                {activeTab === "coverage" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">6. Service Coverage Section</h3>
                        <p className="text-xs text-slate-500">
                          Specify target localities, suburbs, and geographic coverage across Chennai.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-semibold">Coverage Enabled:</span>
                        <input
                          type="checkbox"
                          checked={coverageVisible && showCoverage}
                          onChange={(e) => {
                            setCoverageVisible(e.target.checked);
                            setShowCoverage(e.target.checked);
                          }}
                          className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Heading & Description */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Coverage Section Heading</label>
                        <input
                          type="text"
                          value={coverageHeading}
                          onChange={(e) => setCoverageHeading(e.target.value)}
                          placeholder="Service Coverage in Chennai"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Coverage Description</label>
                        <textarea
                          rows={2}
                          value={coverageDesc}
                          onChange={(e) => setCoverageDesc(e.target.value)}
                          placeholder="Our drivers are stationed across residential and IT hubs..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">City</label>
                          <input
                            type="text"
                            value={coverageCity}
                            onChange={(e) => setCoverageCity(e.target.value)}
                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">State</label>
                          <input
                            type="text"
                            value={coverageState}
                            onChange={(e) => setCoverageState(e.target.value)}
                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                          />
                        </div>
                      </div>

                      {/* Locality Tags Management */}
                      <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                        <label className="text-xs font-bold text-slate-700">
                          Active Service Localities ({localitiesList.length})
                        </label>

                        {/* Interactive Chips */}
                        <div className="flex flex-wrap gap-2">
                          {localitiesList.map((loc, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 border border-orange-200 text-xs font-semibold text-brand-navy"
                            >
                              <MapPin className="w-3 h-3 text-brand-orange" />
                              <span>{loc}</span>
                              <button
                                type="button"
                                onClick={() => setLocalitiesList((prev) => prev.filter((_, idx) => idx !== i))}
                                className="text-slate-400 hover:text-red-500 font-bold ml-1"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>

                        {/* Add custom locality input */}
                        <div className="flex items-center gap-2 pt-2">
                          <input
                            type="text"
                            value={newLocalityInput}
                            onChange={(e) => setNewLocalityInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && newLocalityInput.trim()) {
                                e.preventDefault();
                                if (!localitiesList.includes(newLocalityInput.trim())) {
                                  setLocalitiesList([...localitiesList, newLocalityInput.trim()]);
                                }
                                setNewLocalityInput("");
                              }
                            }}
                            placeholder="Type locality and press Enter (e.g. Mylapore)..."
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-slate-50"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newLocalityInput.trim() && !localitiesList.includes(newLocalityInput.trim())) {
                                setLocalitiesList([...localitiesList, newLocalityInput.trim()]);
                                setNewLocalityInput("");
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-[#11243D] text-white text-xs font-bold shrink-0 hover:bg-[#1a385f]"
                          >
                            Add Tag
                          </button>
                        </div>

                        {/* Quick suggestions chips */}
                        <div className="pt-2">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">
                            Quick-Add Suggested Chennai Clusters:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {CHENNAI_SUGGESTED_LOCALITIES.filter((loc) => !localitiesList.includes(loc)).map((sug) => (
                              <button
                                key={sug}
                                type="button"
                                onClick={() => setLocalitiesList([...localitiesList, sug])}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium"
                              >
                                + {sug}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* 7. FAQ SECTION */}
                {/* ============================================================== */}
                {activeTab === "faqs" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">7. FAQ Section Management</h3>
                        <p className="text-xs text-slate-500">
                          Add, edit, enable/disable, and reorder service-specific questions and answers.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-semibold">FAQs Enabled:</span>
                        <input
                          type="checkbox"
                          checked={showFaq}
                          onChange={(e) => setShowFaq(e.target.checked)}
                          className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Section Heading */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">FAQ Section Heading</label>
                        <input
                          type="text"
                          value={faqsHeading}
                          onChange={(e) => setFaqsHeading(e.target.value)}
                          placeholder="Frequently Asked Questions"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      {/* FAQs List */}
                      <div className="space-y-3">
                        {faqsList.map((faq, idx) => (
                          <div
                            key={idx}
                            className={`p-4 rounded-2xl bg-white border transition-all space-y-3 ${
                              faq.isEnabled ? "border-slate-200 shadow-2xs" : "border-slate-200/50 opacity-60 bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                                  FAQ #{idx + 1}
                                </span>
                                <label className="inline-flex items-center gap-1 text-[11px] text-slate-500 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={faq.isEnabled}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setFaqsList((prev) =>
                                        prev.map((item, i) => (i === idx ? { ...item, isEnabled: checked } : item))
                                      );
                                    }}
                                    className="accent-[#F28C00] rounded-sm cursor-pointer"
                                  />
                                  <span>{faq.isEnabled ? "Enabled" : "Disabled"}</span>
                                </label>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleReorderFaq(idx, "up")}
                                  className="p-1 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                                  title="Move Up"
                                >
                                  <MoveUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === faqsList.length - 1}
                                  onClick={() => handleReorderFaq(idx, "down")}
                                  className="p-1 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                                  title="Move Down"
                                >
                                  <MoveDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setFaqsList((prev) => prev.filter((_, i) => i !== idx))}
                                  className="p-1 rounded-md text-red-500 hover:bg-red-50 ml-1"
                                  title="Delete FAQ"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <input
                                type="text"
                                value={faq.question}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setFaqsList((prev) =>
                                    prev.map((item, i) => (i === idx ? { ...item, question: val } : item))
                                  );
                                }}
                                placeholder="Question (e.g. Can I extend my hourly booking?)"
                                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                              />

                              <textarea
                                rows={2}
                                value={faq.answer}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setFaqsList((prev) =>
                                    prev.map((item, i) => (i === idx ? { ...item, answer: val } : item))
                                  );
                                }}
                                placeholder="Answer..."
                                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                              />
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() =>
                            setFaqsList((prev) => [
                              ...prev,
                              { question: "", answer: "", isEnabled: true },
                            ])
                          }
                          className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#F28C00] text-slate-600 hover:text-brand-orange text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 bg-white"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add New FAQ</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* 8. RELATED SERVICES SECTION */}
                {/* ============================================================== */}
                {activeTab === "related" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">8. Related Services Section</h3>
                        <p className="text-xs text-slate-500">
                          Select other published services to recommend at the bottom of this service page.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-semibold">Related Enabled:</span>
                        <input
                          type="checkbox"
                          checked={showRelatedServices}
                          onChange={(e) => setShowRelatedServices(e.target.checked)}
                          className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Section Heading */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Section Heading</label>
                        <input
                          type="text"
                          value={relatedHeading}
                          onChange={(e) => setRelatedHeading(e.target.value)}
                          placeholder="Related Car Driver Services in Chennai"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      {/* Selectable services grid */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700">
                          Select Related Services ({relatedIds.length} selected)
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {services
                            .filter((s) => s.id !== currentId)
                            .map((s) => {
                              const isChecked = relatedIds.includes(s.id);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setRelatedIds((prev) => prev.filter((id) => id !== s.id));
                                    } else {
                                      setRelatedIds((prev) => [...prev, s.id]);
                                    }
                                  }}
                                  className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                                    isChecked
                                      ? "bg-orange-50/70 border-brand-orange shadow-2xs"
                                      : "bg-white border-slate-200 hover:border-slate-300"
                                  }`}
                                >
                                  <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0">
                                    {isChecked ? (
                                      <CheckSquare className="w-5 h-5 text-brand-orange" />
                                    ) : (
                                      <Square className="w-5 h-5 text-slate-300" />
                                    )}
                                  </div>
                                  <div className="truncate">
                                    <div className="font-bold text-slate-900 text-xs truncate">{s.title}</div>
                                    <div className="text-[10px] text-slate-400 truncate">
                                      {s.category} · /services/{s.slug}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                  </>
                )}

                {/* ============================================================== */}
                {/* 5. CONTACT CTAS & FOOTER BANNER */}
                {/* ============================================================== */}
                {activeTab === "cta" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#11243D]">5. Contact CTAs &amp; Footer Banner</h3>
                        <p className="text-xs text-slate-500">
                          Customize Call &amp; WhatsApp actions and the bottom conversion banner on the service page.
                        </p>
                      </div>
                      {/* [HIDDEN - CTA banner is always enabled on live website] */}
                      {false && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 font-semibold">CTA Enabled:</span>
                          <input
                            type="checkbox"
                            checked={showFinalCta}
                            onChange={(e) => setShowFinalCta(e.target.checked)}
                            className="w-4 h-4 accent-[#F28C00] rounded-sm cursor-pointer"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* CTA Heading */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">CTA Banner Heading</label>
                        <input
                          type="text"
                          value={ctaHeading}
                          onChange={(e) => setCtaHeading(e.target.value)}
                          placeholder="Need a Professional Acting Driver in Chennai Today?"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      {/* CTA Description */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">CTA Banner Description</label>
                        <textarea
                          rows={2}
                          value={ctaDesc}
                          onChange={(e) => setCtaDesc(e.target.value)}
                          placeholder="Our 24/7 Chennai dispatch team is ready to assign an experienced, background-verified driver..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* [HIDDEN CTA FIELDS - Background Style & Book Online button are not used on live service pages. Change false && to re-enable] */}
                      {false && (
                        <>
                          <div className="space-y-1.5 md:col-span-2">
                            <label className="text-xs font-bold text-slate-700">Background Style</label>
                            <select
                              value={ctaBgStyle}
                              onChange={(e) => setCtaBgStyle(e.target.value)}
                              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                            >
                              <option value="navy">Navy Deep (#11243D)</option>
                              <option value="warm">Warm Slate (#0F172A)</option>
                              <option value="gradient">Navy Royal Gradient</option>
                            </select>
                          </div>

                          <div className="space-y-1.5 p-3 rounded-2xl bg-white border border-slate-200">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-bold text-slate-700">Book Now Button</label>
                              <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={ctaShowBooking}
                                  onChange={(e) => setCtaShowBooking(e.target.checked)}
                                  className="accent-[#F28C00] rounded-sm cursor-pointer"
                                />
                                <span>Show</span>
                              </label>
                            </div>
                            <input
                              type="text"
                              value={ctaBookingLabel}
                              onChange={(e) => setCtaBookingLabel(e.target.value)}
                              placeholder="Book Driver Online"
                              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                            />
                            <input
                              type="text"
                              value={ctaBookingUrl}
                              onChange={(e) => setCtaBookingUrl(e.target.value)}
                              placeholder="/book"
                              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 font-mono text-[11px]"
                            />
                          </div>
                        </>
                      )}

                      {/* Call Now Button */}
                      <div className="space-y-1.5 md:col-span-2 p-3 rounded-2xl bg-white border border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">Call Now Button</label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ctaShowCall}
                              onChange={(e) => setCtaShowCall(e.target.checked)}
                              className="accent-[#F28C00] rounded-sm cursor-pointer"
                            />
                            <span>Show</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          value={ctaPhone}
                          onChange={(e) => setCtaPhone(e.target.value)}
                          placeholder="+91 72001 32709"
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                        />
                      </div>

                      {/* WhatsApp Button */}
                      <div className="space-y-1.5 md:col-span-2 p-3 rounded-2xl bg-white border border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">WhatsApp Button</label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ctaShowWhatsapp}
                              onChange={(e) => setCtaShowWhatsapp(e.target.checked)}
                              className="accent-[#F28C00] rounded-sm cursor-pointer"
                            />
                            <span>Show</span>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={ctaWhatsapp}
                            onChange={(e) => setCtaWhatsapp(e.target.value)}
                            placeholder="+91 72001 32709"
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                          />
                          <input
                            type="text"
                            value={ctaWhatsappMessage}
                            onChange={(e) => setCtaWhatsappMessage(e.target.value)}
                            placeholder="Pre-filled message when customer clicks WhatsApp..."
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* 6. SEO SETTINGS */}
                {/* ============================================================== */}
                {activeTab === "seo" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3">
                      <h3 className="text-lg font-bold text-[#11243D]">6. SEO &amp; Social Sharing Settings</h3>
                      <p className="text-xs text-slate-500">
                        Search engine titles, meta descriptions, focus keywords, Open Graph social cards, and schema.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* SEO Title with Char Counter */}
                      <div className="space-y-1.5 md:col-span-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">SEO Meta Title</label>
                          <span
                            className={`text-[11px] font-bold ${
                              seoTitle.length >= 50 && seoTitle.length <= 60
                                ? "text-emerald-600"
                                : seoTitle.length > 60
                                ? "text-red-500"
                                : "text-slate-400"
                            }`}
                          >
                            {seoTitle.length} / 60 characters
                          </span>
                        </div>
                        <input
                          type="text"
                          value={seoTitle}
                          onChange={(e) => setSeoTitle(e.target.value)}
                          placeholder="Acting Driver in Chennai | Verified Car Drivers | Key2Drive"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white font-semibold"
                        />
                      </div>

                      {/* Meta Description with Char Counter */}
                      <div className="space-y-1.5 md:col-span-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">SEO Meta Description</label>
                          <span
                            className={`text-[11px] font-bold ${
                              seoDesc.length >= 140 && seoDesc.length <= 160
                                ? "text-emerald-600"
                                : seoDesc.length > 160
                                ? "text-red-500"
                                : "text-slate-400"
                            }`}
                          >
                            {seoDesc.length} / 160 characters
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          value={seoDesc}
                          onChange={(e) => setSeoDesc(e.target.value)}
                          placeholder="Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport, and outstation with zero surge pricing..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* Focus Keyword */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Focus Keyword</label>
                        <input
                          type="text"
                          value={focusKeyword}
                          onChange={(e) => setFocusKeyword(e.target.value)}
                          placeholder="e.g. Acting Driver in Chennai"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white font-semibold text-brand-orange"
                        />
                      </div>

                      {/* Secondary Keywords */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Secondary Keywords (comma separated)</label>
                        <input
                          type="text"
                          value={secondaryKeywords}
                          onChange={(e) => setSecondaryKeywords(e.target.value)}
                          placeholder="hourly car driver, call driver chennai, driver for my car"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* Canonical URL */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">Canonical URL</label>
                        <input
                          type="text"
                          value={canonicalUrl}
                          onChange={(e) => setCanonicalUrl(e.target.value)}
                          placeholder="https://www.key2drivers.in/services/hourly-driver-chennai"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white font-mono"
                        />
                      </div>

                      {/* OG Title & Description */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">OG Social Title</label>
                        <input
                          type="text"
                          value={ogTitle}
                          onChange={(e) => setOgTitle(e.target.value)}
                          placeholder="Open Graph title for WhatsApp & Facebook share..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">OG Social Description</label>
                        <input
                          type="text"
                          value={ogDesc}
                          onChange={(e) => setOgDesc(e.target.value)}
                          placeholder="Open Graph description..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* OG Image Upload & Alt */}
                      <div className="space-y-1.5 md:col-span-2 p-3 rounded-2xl bg-white border border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700">OG Social Image (1200x630)</label>
                          <button
                            type="button"
                            onClick={() => triggerImageUpload("seo")}
                            disabled={uploadingImage}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange hover:underline"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Upload Image</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={ogImage}
                          onChange={(e) => setOgImage(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 font-mono"
                        />
                        <div className="space-y-1 pt-1">
                          <label className="text-[11px] font-bold text-slate-600">OG Image Alt Text</label>
                          <input
                            type="text"
                            value={ogImageAlt}
                            onChange={(e) => setOgImageAlt(e.target.value)}
                            placeholder="e.g. Key2Drive Acting Driver in Chennai"
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                      </div>

                      {/* Index / Follow directives & Schema Type */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Search Robots Directives</label>
                        <div className="flex items-center gap-4 pt-1">
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={robotsIndex}
                              onChange={(e) => setRobotsIndex(e.target.checked)}
                              className="accent-[#F28C00] rounded-sm cursor-pointer"
                            />
                            <span>Index (Google Search)</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={robotsFollow}
                              onChange={(e) => setRobotsFollow(e.target.checked)}
                              className="accent-[#F28C00] rounded-sm cursor-pointer"
                            />
                            <span>Follow Links</span>
                          </label>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Schema JSON-LD Type</label>
                        <select
                          value={schemaType}
                          onChange={(e) => setSchemaType(e.target.value)}
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        >
                          <option value="Service">Service</option>
                          <option value="ProfessionalService">ProfessionalService</option>
                          <option value="LocalBusiness">LocalBusiness</option>
                        </select>
                      </div>

                      {/* LIVE GOOGLE SERP CARD PREVIEW */}
                      <div className="md:col-span-2 pt-2">
                        <label className="text-xs font-bold text-slate-700 block mb-2">
                          Live Google SERP Search Snippet Preview:
                        </label>
                        <div className="p-4 rounded-2xl bg-white border border-slate-300 shadow-xs max-w-xl text-left font-sans">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-[#11243D]">
                              K2
                            </div>
                            <div>
                              <div className="text-[12px] text-slate-800 font-semibold leading-none">
                                Key2Drive Acting Drivers
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                https://www.key2drivers.in &gt; services &gt; {slug || "service"}
                              </div>
                            </div>
                          </div>
                          <div className="text-base text-[#1a0dab] hover:underline font-medium cursor-pointer leading-tight mb-1">
                            {seoTitle || `${title || "Service"} | Key2Drive`}
                          </div>
                          <div className="text-xs text-[#4d5156] leading-relaxed line-clamp-2">
                            {seoDesc ||
                              shortDescription ||
                              "Hire a verified acting driver in Chennai for your own car. 24/7 service, hourly, full-day, outstation."}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* [HIDDEN SECTION: 11. PAGE DISPLAY SETTINGS] */}
                {/* Section ordering & toggles are currently fixed on the live website. Remove `false && (` wrapper and uncomment sidebar tab to re-enable. */}
                {/* ============================================================== */}
                {false && activeTab === "display" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="border-b border-slate-200 pb-3">
                      <h3 className="text-lg font-bold text-[#11243D]">11. Page Display Settings & Section Ordering</h3>
                      <p className="text-xs text-slate-500">
                        Independently control which sections appear on the frontend service page and their exact display sequence.
                      </p>
                    </div>

                    {/* Section Visibility Switches */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-[#11243D] uppercase tracking-wider">
                          Section Visibility Switches
                        </span>
                        <span className="text-[11px] text-slate-400">Show or hide any section completely</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {[
                          { key: "hero", label: "Hero Section", active: showHero, toggle: () => setShowHero(!showHero) },
                          { key: "description", label: "Service Description", active: showDescription, toggle: () => setShowDescription(!showDescription) },
                          { key: "features", label: "Features & Assurances", active: showFeatures, toggle: () => setShowFeatures(!showFeatures) },
                          { key: "benefits", label: "Benefits & Use Cases", active: showBenefits, toggle: () => setShowBenefits(!showBenefits) },
                          { key: "coverage", label: "Service Coverage", active: showCoverage, toggle: () => setShowCoverage(!showCoverage) },
                          { key: "faq", label: "FAQ Accordion", active: showFaq, toggle: () => setShowFaq(!showFaq) },
                          { key: "related", label: "Related Services", active: showRelatedServices, toggle: () => setShowRelatedServices(!showRelatedServices) },
                          { key: "cta", label: "Final Booking CTA", active: showFinalCta, toggle: () => setShowFinalCta(!showFinalCta) },
                        ].map((item) => (
                          <div
                            key={item.key}
                            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
                          >
                            <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                            <button
                              type="button"
                              onClick={item.toggle}
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                item.active
                                  ? "bg-emerald-600 text-white shadow-2xs"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {item.active ? "Visible" : "Hidden"}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section Ordering List */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div>
                          <span className="text-xs font-bold text-[#11243D] uppercase tracking-wider block">
                            Section Display Ordering
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Use the Up (▲) and Down (▼) buttons to reorder sections on the page.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSectionOrder([
                              "hero",
                              "description",
                              "features",
                              "benefits",
                              "coverage",
                              "faq",
                              "related",
                              "cta",
                            ])
                          }
                          className="text-[10px] text-brand-orange font-bold hover:underline"
                        >
                          Reset Default Order
                        </button>
                      </div>

                      <div className="space-y-2 pt-2">
                        {sectionOrder.map((secKey, idx) => {
                          const visible = isSectionVisible(secKey);
                          return (
                            <div
                              key={secKey}
                              className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                                visible
                                  ? "bg-white border-slate-200 shadow-2xs"
                                  : "bg-slate-50 border-slate-200/60 opacity-60"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-lg bg-slate-100 text-[#11243D] font-bold text-xs flex items-center justify-center shrink-0">
                                  #{idx + 1}
                                </span>
                                <div>
                                  <div className="text-xs font-bold text-slate-800">
                                    {getSectionLabel(secKey)}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-mono">
                                    id: {secKey}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleSectionVisible(secKey)}
                                  title={visible ? "Hide this section" : "Show this section"}
                                  className={`p-1.5 rounded-lg border text-xs font-semibold ${
                                    visible
                                      ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                                      : "border-slate-300 text-slate-400 bg-slate-100"
                                  }`}
                                >
                                  {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                </button>

                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleReorderSection(idx, "up")}
                                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                                  title="Move Up"
                                >
                                  <MoveUp className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  disabled={idx === sectionOrder.length - 1}
                                  onClick={() => handleReorderSection(idx, "down")}
                                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                                  title="Move Down"
                                >
                                  <MoveDown className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MULTI-DEVICE PREVIEW MODAL (DESKTOP, TABLET, MOBILE, SERP) */}
      {/* ========================================================================= */}
      {previewModalOpen && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-hidden"
          onClick={() => setPreviewModalOpen(false)}
        >
          <div
            className="bg-[#FAF9F6] border border-slate-300 rounded-3xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                  Live Service Preview
                </span>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs font-bold text-[#11243D]">{title || "Untitled Service"}</span>
              </div>

              {/* Device Selectors */}
              <div className="flex items-center gap-2">
                <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-colors ${
                      previewDevice === "desktop" ? "bg-white text-[#11243D] shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("tablet")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-colors ${
                      previewDevice === "tablet" ? "bg-white text-[#11243D] shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span>Tablet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-colors ${
                      previewDevice === "mobile" ? "bg-white text-[#11243D] shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("serp")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-colors ${
                      previewDevice === "serp" ? "bg-white text-[#11243D] shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>SERP Card</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 ml-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Preview Frame Container */}
            <div className="flex-1 bg-slate-900/10 p-4 sm:p-6 overflow-y-auto flex items-start justify-center">
              {previewDevice === "serp" ? (
                /* Google SERP Card Preview */
                <div className="w-full max-w-xl bg-white p-6 rounded-2xl border border-slate-300 shadow-md text-left mt-8">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-[#11243D]">
                      K2
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-800 font-semibold leading-none">
                        Key2Drive Acting Drivers
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        https://www.key2drivers.in &gt; services &gt; {slug || "service"}
                      </div>
                    </div>
                  </div>
                  <div className="text-lg text-[#1a0dab] hover:underline font-medium cursor-pointer leading-tight mb-1.5">
                    {seoTitle || `${title || "Service"} | Key2Drive`}
                  </div>
                  <div className="text-xs text-[#4d5156] leading-relaxed">
                    {seoDesc ||
                      shortDescription ||
                      "Hire a verified acting driver in Chennai for your own car. 24/7 service, hourly, full-day, outstation."}
                  </div>
                </div>
              ) : (
                /* Rendered Frontend Simulator */
                <div
                  className={`bg-[#FAF9F6] border border-slate-300 rounded-2xl shadow-xl overflow-y-auto transition-all duration-300 ${
                    previewDevice === "desktop"
                      ? "w-full max-w-4xl"
                      : previewDevice === "tablet"
                      ? "w-[768px]"
                      : "w-[375px]"
                  }`}
                  style={{ maxHeight: "80vh" }}
                >
                  {/* Breadcrumb preview (always matches live PageBreadcrumb) */}
                  <div className="px-4 py-2 border-b border-slate-200 bg-white text-[11px] text-slate-500 flex items-center gap-1.5">
                    <span>Home</span>
                    <span>&gt;</span>
                    <span>Services</span>
                    <span>&gt;</span>
                    <span className="font-bold text-[#11243D]">{title || "Service Name"}</span>
                  </div>

                  {/* Hero preview (synced with live /services/[slug] hero) */}
                  <div className="p-6 sm:p-8 text-white bg-[#11243D]">
                    <div className={`grid gap-5 items-center ${previewDevice === "mobile" || !heroDesktopImage ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-12"}`}>
                      <div className={previewDevice === "mobile" || !heroDesktopImage ? "" : "sm:col-span-7"}>
                        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2">
                          {heroHeading || title || "Service Heading"}
                        </h1>
                        <p className="text-xs text-white/80 max-w-xl mb-4 leading-relaxed">
                          {heroDescription || shortDescription || "Hero description preview..."}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {heroShowCall && (
                            <button type="button" className="px-3.5 py-2 rounded-full bg-amber-400 text-slate-950 font-bold text-xs">
                              Call: {heroPhone || ctaPhone}
                            </button>
                          )}
                          {heroShowWhatsapp && (
                            <button type="button" className="px-3.5 py-2 rounded-full bg-[#25D366] text-white font-bold text-xs">
                              WhatsApp
                            </button>
                          )}
                        </div>
                      </div>
                      {heroDesktopImage && (
                        <div className={previewDevice === "mobile" ? "w-full" : "sm:col-span-5"}>
                          <div className="rounded-xl overflow-hidden border border-white/15 aspect-16/10 bg-slate-900">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={heroDesktopImage} alt={heroImageAlt || title} className="w-full h-full object-cover" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Body Preview Sections (synced with live /services/[slug]) */}
                  <div className="p-6 space-y-6">
                    {(descMain || descAdditional || featuresList.length > 0) && (
                      <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
                        <h2 className="text-lg font-bold text-[#11243D]">
                          {descHeading || `About ${title || "Service"}`}
                        </h2>
                        {descMain && (
                          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                            {descMain}
                          </p>
                        )}
                        {descAdditional && (
                          <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-2">
                            {descAdditional}
                          </p>
                        )}
                        {featuresList.length > 0 && (
                          <div className="pt-3 border-t border-slate-100 space-y-2">
                            <h3 className="text-xs font-bold text-[#11243D]">
                              {featuresHeading || "What to Expect"}
                            </h3>
                            <ul className="space-y-1.5">
                              {featuresList.map((f, i) => (
                                <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>
                                    <span className="font-semibold text-[#11243D]">{f.title}</span>
                                    {f.description ? ` — ${f.description}` : ""}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* [HIDDEN PREVIEW SECTIONS: Benefits, Coverage, FAQs - Remove `false && (` to re-enable] */}
                    {false && (
                      <>
                        {showBenefits && benefitsList.length > 0 && (
                          <div className="space-y-3">
                            <h2 className="text-base font-bold text-[#11243D]">{benefitsHeading}</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {benefitsList.map((b, i) => (
                                <div key={i} className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                  <div className="font-bold text-xs text-[#11243D]">{b.title}</div>
                                  <p className="text-[11px] text-slate-500 leading-relaxed">{b.description}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* Bottom CTA Banner Preview */}
                    <div className="p-6 rounded-2xl bg-[#11243D] text-white text-center space-y-3">
                      <h2 className="text-lg font-bold">{ctaHeading || `Need ${title || "Service"} in Chennai Today?`}</h2>
                      <p className="text-xs text-white/80 max-w-md mx-auto">{ctaDesc}</p>
                      <div className="flex flex-wrap justify-center gap-2 pt-2">
                        {ctaShowCall && (
                          <button className="px-3.5 py-2 rounded-full bg-amber-400 text-slate-950 font-bold text-xs">
                            Call: {ctaPhone}
                          </button>
                        )}
                        {ctaShowWhatsapp && (
                          <button className="px-3.5 py-2 rounded-full bg-[#25D366] text-white font-bold text-xs">
                            WhatsApp
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {deleteModalOpen && serviceToDelete && (
        <div className="fixed inset-0 z-60 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Delete Service?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to permanently delete{" "}
                <span className="font-bold text-slate-800">&quot;{serviceToDelete.title}&quot;</span>? This will cascade
                remove its hero, features, FAQs, and SEO metadata.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
