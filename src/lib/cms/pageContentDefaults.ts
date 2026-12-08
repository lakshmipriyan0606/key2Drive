export type SitePageKey =
  | "home"
  | "about"
  | "servicesOverview"
  | "contact"
  | "blogOverview"
  | "terms"
  | "global";

export interface TrustItemContent {
  title: string;
  subtitle: string;
  icon: "shield" | "clock" | "car" | "rupee";
}

export interface JourneyStepContent {
  num: 1 | 2 | 3;
  mobileTab: string;
  desktopTab: string;
  eyebrow: string;
  sublabel: string;
  title: string;
  description: string;
}

export interface ServiceAreaContent {
  name: string;
  desc: string;
}

export interface FaqItemContent {
  question: string;
  answer: string;
}

export interface HomePageContent {
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  heroPosterImage: string;
  heroImageAlt: string;
  heroVideoUrl: string;
  heroShowVideo: boolean;
  heroBadgeVerified: string;
  heroBadgeLocation: string;
  trustStrip: TrustItemContent[];
  journeyBadge: string;
  journeyHeading: string;
  journeySubtitle: string;
  journeySteps: JourneyStepContent[];
  areasBadge: string;
  areasHeading: string;
  areasSubtitle: string;
  areasFooterPrompt: string;
  areas: ServiceAreaContent[];
  faqBadge: string;
  faqHeading: string;
  faqSubtitle: string;
  faqs: FaqItemContent[];
  ctaHeading: string;
  ctaSubtitle: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
}

export interface AboutMetricItem {
  value: string;
  suffix: string;
  label: string;
  isRating?: boolean;
}

export interface AboutPillarItem {
  title: string;
  description: string;
  badge: string;
}

export interface AboutVettingStep {
  step: string;
  title: string;
  desc: string;
  badge: string;
}

export interface AboutPageContent {
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  heroImageAlt: string;
  heroBadgeVerified: string;
  heroBadgeLocation: string;
  primaryCtaLabel: string;
  metrics: AboutMetricItem[];
  pillarsBadge: string;
  pillarsHeading: string;
  pillars: AboutPillarItem[];
  storyBadge: string;
  storyHeading: string;
  storyParagraphs: string[];
  storyPromises: string[];
  guaranteeTitle: string;
  guaranteeDescription: string;
  guaranteeBoxTitle: string;
  guaranteeBoxBody: string;
  vettingBadge: string;
  vettingHeading: string;
  vettingSubtitle: string;
  vettingSteps: AboutVettingStep[];
  ctaHeading: string;
  ctaSubtitle: string;
  ctaPrimaryLabel: string;
}

export interface ServicesOverviewContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroImageAlt: string;
  heroBannerTitle: string;
  heroBannerStatus: string;
  helpBannerTitle: string;
  helpBannerSubtitle: string;
}

export interface ContactLocationItem {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
  mapQuery: string;
  directionsUrl: string;
}

export interface ContactPageContent {
  heroTitle: string;
  heroSubtitle: string;
  backgroundImage: string;
  backgroundImageAlt: string;
  bottomNotice: string;
  formHeading: string;
  areasHeading: string;
  areasNote: string;
  serviceAreasList: string[];
  mapEnabled: boolean;
  mapHeading: string;
  mapSubtitle: string;
  mapQuery: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  locations: ContactLocationItem[];
}

export interface BlogOverviewContent {
  heroTitle: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  featuredBadge: string;
}

export interface TermsSectionContent {
  id: number;
  title: string;
  content: string[];
}

export interface TermsPageContent {
  heroTitle: string;
  heroSubtitle: string;
  summaryCardTitle: string;
  summaryCardBody: string;
  noticeTitle: string;
  noticeBody: string;
  sections: TermsSectionContent[];
}

export interface GlobalBrandContent {
  brandName: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  whatsappGreeting: string;
  emailDisplay: string;
  addressDisplay: string;
  footerTagline: string;
  copyrightText: string;
}

export interface AllSitePageContents {
  home: HomePageContent;
  about: AboutPageContent;
  servicesOverview: ServicesOverviewContent;
  contact: ContactPageContent;
  blogOverview: BlogOverviewContent;
  terms: TermsPageContent;
  global: GlobalBrandContent;
}

export const DEFAULT_GLOBAL_CONTENT: GlobalBrandContent = {
  brandName: "Key2Drive",
  phoneDisplay: "+91 72001 32709",
  phoneTel: "+917200132709",
  whatsappNumber: "917200132709",
  whatsappGreeting: `*Hello Key2Drive!*
I would like to book a professional acting driver for my car.

• Pickup Address / Area: 
• Date & Time: 
• Car Model & Transmission (Manual / Automatic): 
• Service Required (Hourly / Full Day / Airport / Outstation): 

Please share driver availability and charges. Thank you!`,
  emailDisplay: "key2drivers@gmail.com",
  addressDisplay: "Saai Avenue, Sekar Nagar, New Perungalathur, Chennai - 600063",
  footerTagline:
    "Key2Drive is a premier acting driver service platform delivering verified, professional drivers directly to your vehicle for city traffic, outstation trips, family duties, and airport transfers.",
  copyrightText: "Key2Drive Mobility Solutions Pvt. Ltd. All rights reserved.",
};

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  heroTitleLine1: "Acting Driver in Chennai",
  heroTitleHighlight: "for Your Own Car",
  heroSubtitle:
    "Need someone trustworthy to drive your car in Chennai traffic? Key2Drive sends a background-verified acting driver to your doorstep, ready to drive your Swift, Innova, Creta or luxury car, manual or automatic. Book by the hour, for a full day, for an airport trip or for an outstation journey. You relax; we drive.",
  primaryCtaLabel: "Book a Driver Now",
  primaryCtaHref: "/book",
  secondaryCtaLabel: "Explore Services",
  secondaryCtaHref: "/services",
  heroPosterImage: "/images/chauffeur-indian.jpg",
  heroImageAlt: "Professional Indian Acting Driver for Personal Cars",
  heroVideoUrl: "/videos/heroclip.mp4",
  heroShowVideo: true,
  heroBadgeVerified: "100% Background Verified",
  heroBadgeLocation: "New Perungalathur, Chennai",
  trustStrip: [
    { title: "Verified Drivers", subtitle: "Govt ID & DL Verified", icon: "shield" },
    { title: "24/7 Chennai Dispatch", subtitle: "Early flight or late night", icon: "clock" },
    { title: "Your Own Car", subtitle: "Manual & Automatic, SUV", icon: "car" },
    { title: "Zero Surge Pricing", subtitle: "Fixed transparent rates", icon: "rupee" },
  ],
  journeyBadge: "Easy 3-Step Booking",
  journeyHeading: "How to Book an Acting Driver in Chennai",
  journeySubtitle:
    "Book an experienced, background-verified driver for your own car in three effortless steps with transparent pricing and zero paperwork.",
  journeySteps: [
    {
      num: 1,
      mobileTab: "1. Details",
      desktopTab: "1. Trip Details",
      eyebrow: "Step 01 • Trip Request",
      sublabel: "Call, WhatsApp or Web",
      title: "Share Your Trip Details",
      description:
        "Contact us with your pickup location in Chennai, date, start time, and car type (manual or automatic). Book quickly by phone, WhatsApp, or our simple online form.",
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
    },
  ],
  areasBadge: "Local Chennai Reach",
  areasHeading: "Areas We Serve in Chennai",
  areasSubtitle:
    "Headquartered at New Perungalathur, Key2Drive covers Chennai metropolitan area and the GST/OMR corridors with reliable doorstep driver allocation:",
  areasFooterPrompt:
    "Looking for an acting driver near you? Call our dispatch desk for immediate driver availability in your neighbourhood.",
  areas: [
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
  ],
  faqBadge: "Acting Driver FAQ",
  faqHeading: "Frequently Asked Questions about Acting Driver Service in Chennai",
  faqSubtitle:
    "Clear answers regarding bookings, safety protocols, charges, and driver allocation across Chennai.",
  faqs: [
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
        "Key2Drive offers transparent, competitive rates for hourly city errands, full-day packages, airport transfers, and outstation trips. We enforce a strict zero-surge policy with no hidden extras or peak-hour multipliers. Speak directly with our 24/7 dispatch desk or view service details for an instant quote.",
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
  ],
  ctaHeading: "Book an Experienced Acting Driver in Chennai Today",
  ctaSubtitle:
    "Whether for your daily city commute, early morning Chennai airport transfer, or a weekend family trip, let Key2Drive take the wheel of your car.",
  ctaPrimaryLabel: "Book a Driver Now",
  ctaPrimaryHref: "/book",
};

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  heroTitle: "Chennai's Trusted Acting Driver Service for Your Own Car",
  heroDescription:
    "Key2Drive was founded with a singular purpose: to relieve Chennai car owners from everyday traffic exhaustion, parking hassles, and driving fatigue. We send background-verified, experienced acting drivers directly to your doorstep anywhere in Chennai—so you can travel in complete comfort inside your own car.",
  heroImage: "/images/about-driver-indian.jpg",
  heroImageAlt: "Key2Drive verified acting driver in Chennai",
  heroBadgeVerified: "100% Background Verified",
  heroBadgeLocation: "New Perungalathur, Chennai",
  primaryCtaLabel: "Book a Driver Now",
  metrics: [
    { value: "50", suffix: "+", label: "Trips Safely Completed" },
    { value: "4.9", suffix: "", label: "Average Customer Rating", isRating: true },
    { value: "25", suffix: " Mins", label: "Avg. Doorstep Arrival" },
    { value: "100", suffix: "%", label: "Verified Drivers" },
  ],
  pillarsBadge: "Why Key2Drive Chennai",
  pillarsHeading: "Built Around Safety, Skill & Transparency",
  pillars: [
    {
      title: "100% Police & DL Verified",
      description:
        "Every driver undergoes thorough criminal background screening, government driving licence authentication, and residential address checks before joining.",
      badge: "Zero Crime Record Guarantee",
    },
    {
      title: "Manual, Automatic & EV Experts",
      description:
        "Complete transmission mastery across manual clutches, automatics (AMT, CVT, DCT, Torque Converter), and modern electric vehicles like Nexon EV and Ioniq.",
      badge: "All Car Models Handled",
    },
    {
      title: "Fixed Rates & Zero Surge",
      description:
        "Transparent hourly and outstation tariffs with zero hidden fees. We never inflate rates during office rush hours, monsoon rains, or festive holidays.",
      badge: "100% Upfront Pricing",
    },
    {
      title: "24/7 Doorstep Dispatch",
      description:
        "Instant driver dispatch arriving in 25–45 minutes anywhere in Chennai, including early 4 AM airport flights and late-night party returns.",
      badge: "Round-the-Clock Support",
    },
  ],
  storyBadge: "Our Story & Purpose",
  storyHeading: "Why Chennai Car Owners Rely on Key2Drive",
  storyParagraphs: [
    "Driving in Chennai is becoming more demanding by the day. Whether navigating peak-hour traffic jams on Mount Road, the IT corridor snarls on OMR, or heading out at 4:00 AM for a flight at Chennai International Airport (MAA), car owners frequently spend their energy fighting traffic rather than relaxing.",
    "Key2Drive was founded to change that reality. We believe that your personal vehicle should be a sanctuary of comfort, not a source of driving fatigue. With our on-demand acting driver service, you get the best of both worlds: traveling in the privacy and hygiene of your own car, with a skilled, respectful driver at the wheel.",
    "From short 4-hour city errands and full-day office commutes to long outstation family vacations to Pondicherry, Tirupati, or Coimbatore, Key2Drive ensures every kilometer is driven safely, smoothly, and punctually.",
  ],
  storyPromises: [
    "Zero Peak Surge Pricing",
    "Police & DL Authenticated",
    "Manual, Automatic & EV Ready",
    "24/7 Doorstep Dispatch",
  ],
  guaranteeTitle: "Key2Drive Safety & Trust Guarantee",
  guaranteeDescription:
    "Handing over your car keys requires absolute trust. That is why every Key2Drive driver is handpicked, background-checked, and regularly trained on defensive driving, polite communication, and emergency procedures.",
  guaranteeBoxTitle: "Our Direct Guarantee:",
  guaranteeBoxBody:
    "If you are ever dissatisfied with your driver's punctuality or conduct, our 24/7 Chennai dispatch desk provides immediate driver replacement or full resolution.",
  vettingBadge: "Safety First",
  vettingHeading: "How We Verify Every Acting Driver",
  vettingSubtitle:
    "Before any driver is assigned to your car, they must clear our comprehensive 6-stage verification & support process:",
  vettingSteps: [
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
  ],
  ctaHeading: "Book an Acting Driver in Chennai Today",
  ctaSubtitle:
    "Call our 24/7 Chennai dispatch desk or book online in 60 seconds. An experienced driver will arrive right at your doorstep.",
  ctaPrimaryLabel: "Book a Driver Now",
};

export const DEFAULT_SERVICES_OVERVIEW_CONTENT: ServicesOverviewContent = {
  heroTitle: "Car Driver Services in Chennai",
  heroSubtitle:
    "Key2Drive provides professional, background-verified drivers for your own car across Chennai. Compare our specialized services below to find the ideal option for your trip, or call our 24/7 dispatch desk.",
  heroImage: "/images/chauffeur-indian.jpg",
  heroImageAlt: "Car Driver Services in Chennai - Key2Drive",
  heroBannerTitle: "Manual & Automatic Certified Drivers",
  heroBannerStatus: "Available 24/7",
  helpBannerTitle: "Not sure which service suits your trip?",
  helpBannerSubtitle:
    "Call our 24/7 Chennai dispatch desk and our coordinator will recommend the ideal driver plan within 60 seconds.",
};

export const DEFAULT_CONTACT_CONTENT: ContactPageContent = {
  heroTitle: "Contact Key2Drive | Acting Driver Booking Enquiries",
  heroSubtitle:
    "Contact Key2Drive for acting driver bookings and service enquiries across our available locations in Tamil Nadu.",
  backgroundImage:
    "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?q=80&w=1000&auto=format&fit=crop",
  backgroundImageAlt: "Key2Drive Acting Driver Booking Center in Tamil Nadu",
  bottomNotice:
    "Official Key2Drive helpline operating 24 hours daily. Professional verified drivers dispatched directly to your vehicle.",
  formHeading: "Send us a Message",
  areasHeading: "Chennai & Tamil Nadu Coverage",
  areasNote: "24/7 doorstep driver dispatch across Chennai, GST Road, OMR, ECR & outstation corridors.",
  serviceAreasList: [
    "New Perungalathur & Vandalur",
    "Tambaram & Chromepet",
    "Velachery & Guindy",
    "Adyar & Besant Nagar",
    "OMR IT Corridor",
    "Anna Nagar & T. Nagar",
    "Chennai Airport (MAA)",
    "Porur & Vanagaram",
  ],
  mapEnabled: true,
  mapHeading: "Find Key2Drive Dispatch Hub & Service Locations",
  mapSubtitle:
    "Headquartered at New Perungalathur, Chennai with 24/7 doorstep acting driver dispatch across Chennai and Tamil Nadu. Load the interactive map below or open directions directly in Google Maps.",
  mapQuery: "12.905399,80.0841896",
  mapEmbedUrl: "",
  mapDirectionsUrl:
    "https://www.google.com/maps/place/Key2Drive+-+Acting+Driver+services+-+Chennai,+Tamilnadu/@12.905399,80.0841896,17z/data=!3m1!4b1!4m6!3m5!1s0x3a52f59bde9a9ae1:0x5a4276cbfa7a26f3!8m2!3d12.905399!4d80.0841896!16s%2Fg%2F11z_67d42c",
  locations: [
    {
      id: "loc-chennai-hq",
      name: "Key2Drive - Acting Driver Services (Chennai HQ)",
      address: "Saai Avenue, Sekar Nagar, New Perungalathur, Chennai - 600063",
      city: "Chennai, Tamil Nadu",
      phone: "+91 72001 32709",
      hours: "24 Hours / 7 Days",
      mapQuery: "12.905399,80.0841896",
      directionsUrl:
        "https://www.google.com/maps/place/Key2Drive+-+Acting+Driver+services+-+Chennai,+Tamilnadu/@12.905399,80.0841896,17z/data=!3m1!4b1!4m6!3m5!1s0x3a52f59bde9a9ae1:0x5a4276cbfa7a26f3!8m2!3d12.905399!4d80.0841896!16s%2Fg%2F11z_67d42c",
    },
  ],
};

export const DEFAULT_BLOG_OVERVIEW_CONTENT: BlogOverviewContent = {
  heroTitle: "Chennai Acting Driver Guides &",
  heroTitleHighlight: "Travel Insights",
  heroSubtitle:
    "Practical tips on safe driver verification, airport pickup planning, highway outstation checklists, and stress-free commuting in your personal car across Tamil Nadu.",
  featuredBadge: "Featured Guide",
};

export const DEFAULT_TERMS_CONTENT: TermsPageContent = {
  heroTitle: "Terms & Conditions | Service & Cancellation Policy",
  heroSubtitle:
    "Review the terms and conditions, cancellation policy, night allowances, and service guidelines for Key2Drive acting driver services in Tamil Nadu.",
  summaryCardTitle: "Clear & Transparent Policies",
  summaryCardBody:
    "Fair cancellation windows, clear waiting grace periods, and zero hidden charges across all Chennai & outstation trips.",
  noticeTitle: "[Pending Client Review] Reference Draft:",
  noticeBody:
    "The policies, liability provisions, and contractual terms presented below represent a structured reference draft for Key2Drive platform operations. Subject to formal legal counsel approval.",
  sections: [
    {
      id: 1,
      title: "Booking Conditions",
      content: [
        "All bookings made through the Key2Drive portal or telephone dispatch represent a formal reservation request for professional acting driver services.",
        "The customer warrants that the vehicle provided is registered, roadworthy, and covered by valid comprehensive third-party insurance as mandated by Indian Motor Vehicles Act.",
        "A booking is confirmed only upon system generation of a verified Booking Reference (e.g., K2D-YYYYMMDD-XXXX).",
      ],
    },
    {
      id: 2,
      title: "Payment Terms",
      content: [
        "Standard journeys are payable post-completion directly to the assigned driver via UPI or Cash.",
        "Corporate or outstation reservations exceeding 24 hours may require an initial security deposit of 20% prior to dispatch.",
        "All tariffs are inclusive of base driver services. Parking tolls, interstate entry permits, and state border taxes remain the direct responsibility of the customer.",
      ],
    },
    {
      id: 3,
      title: "Cancellation Policy",
      content: [
        "Free cancellation is permitted up to 2 hours prior to scheduled pickup time with zero cancellation charges.",
        "Cancellations initiated within 2 hours of pickup or after driver departure to location incur a nominal dispatch fee confirmed upfront with dispatch.",
        "In the event of a customer no-show after 30 minutes of scheduled arrival without notice, the booking is marked as cancelled.",
      ],
    },
    {
      id: 4,
      title: "Refunds",
      content: [
        "Advance payments or deposits eligible for refund will be processed to the original payment source within 3–5 business days.",
        "Disputed journeys or quality escalations are reviewed within 24 hours by Key2Drive Operations Lead.",
      ],
    },
    {
      id: 5,
      title: "Waiting Time",
      content: [
        "A complimentary 15-minute grace period applies to all standard city pickups from the scheduled booking time.",
        "Airport arrivals receive a 30-minute complimentary waiting window from flight touchdown.",
        "Subsequent waiting beyond the grace period is billed at nominal waiting rates agreed upfront with dispatch and logged in the digital trip ledger.",
      ],
    },
    {
      id: 6,
      title: "Additional Charges",
      content: [
        "Night allowance: Trips operating between 10:00 PM and 06:00 AM incur a nominal night allowance to directly compensate late-night drivers, discussed and agreed with dispatch prior to trip confirmation.",
        "Outstation driver food & stay allowance: Outstation trips overnight require standard driver food and lodging allowance, agreed upfront with dispatch.",
        "Overtime: Extra hours beyond the booked package slab are calculated in 30-minute increments.",
      ],
    },
    {
      id: 7,
      title: "Customer Responsibilities",
      content: [
        "The vehicle owner or representative must possess all authentic vehicle documents including RC book, valid insurance policy, and PUC certificate.",
        "The customer is responsible for vehicle mechanical integrity (brakes, tires, fuel levels).",
        "Key2Drive drivers reserve the right to decline operating vehicles in visibly unsafe mechanical condition.",
      ],
    },
    {
      id: 8,
      title: "Driver Standards & Code of Conduct",
      content: [
        "Every Key2Drive driver is government ID and driving license verified, background-checked, and trained in defensive driving techniques.",
        "Drivers adhere to zero-tolerance policies regarding alcohol, substances, or reckless navigation.",
        "Drivers are instructed to respect absolute client privacy and discretion regarding conversations and belongings.",
      ],
    },
    {
      id: 9,
      title: "Privacy & Discretion",
      content: [
        "Customer contact information, itinerary details, and pickup destinations are strictly confidential and encrypted in transit.",
        "We do not sell, barter, or distribute customer trip data to third-party marketing entities under any circumstances.",
      ],
    },
    {
      id: 10,
      title: "Limitation of Liability",
      content: [
        "Key2Drive acts as a professional acting driver dispatch agency. The vehicle owner's motor insurance is the primary coverage for vehicle accidental damages.",
        "In any event of driver-attributed minor negligence, Key2Drive internal incident investigation and mediation procedures apply.",
        "Force Majeure: Neither party shall be liable for failure to perform due to acts of God, extreme flash flooding, or civil unrest.",
      ],
    },
  ],
};

export const DEFAULT_SITE_CONTENT: AllSitePageContents = {
  home: DEFAULT_HOME_CONTENT,
  about: DEFAULT_ABOUT_CONTENT,
  servicesOverview: DEFAULT_SERVICES_OVERVIEW_CONTENT,
  contact: DEFAULT_CONTACT_CONTENT,
  blogOverview: DEFAULT_BLOG_OVERVIEW_CONTENT,
  terms: DEFAULT_TERMS_CONTENT,
  global: DEFAULT_GLOBAL_CONTENT,
};

export const VALID_PAGE_KEYS: readonly SitePageKey[] = [
  "home",
  "about",
  "servicesOverview",
  "contact",
  "blogOverview",
  "terms",
  "global",
] as const;

export function buildWhatsAppHref(number: string, message: string): string {
  const digits = (number || "917200132709").replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message || DEFAULT_GLOBAL_CONTENT.whatsappGreeting)}`;
}
