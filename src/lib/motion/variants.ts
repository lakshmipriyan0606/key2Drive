/**
 * Key2Drive Framer Motion Reusable Animation Variants
 * Crafted for a luxury, reliable chauffeur brand aesthetic.
 * Path: src/lib/motion/variants.ts
 */

import type { Variants, Transition } from "framer-motion";
import { MOTION_DURATIONS, MOTION_EASINGS } from "./motionTokens";

/**
 * Standard subtle fade up for sections and content cards
 */
export const fadeUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: MOTION_EASINGS.easeOut,
    },
  },
};

/**
 * Gentle pure opacity reveal (no displacement, optimal for text paragraphs & badges)
 */
export const fadeInVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

/**
 * Parent container variant that staggers the entrance of its child elements
 */
export const staggerContainerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

/**
 * Fast stagger for compact lists (e.g. localities pills, small badges)
 */
export const fastStaggerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

/**
 * Individual item inside a staggered container
 */
export const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: MOTION_EASINGS.easeOut,
    },
  },
};

/**
 * Hero Primary H1 Entrance
 */
export const heroHeadingVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: MOTION_EASINGS.easeOutPunch,
    },
  },
};

/**
 * Hero Subtitle / Description Entrance
 */
export const heroDescriptionVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: 0.12,
      ease: MOTION_EASINGS.easeOut,
    },
  },
};

/**
 * Hero Action CTAs (Book Now, Explore, WhatsApp)
 */
export const heroCtaVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      delay: 0.22,
      ease: MOTION_EASINGS.easeOut,
    },
  },
};

/**
 * Hero Image / Video Visual Container (subtle scale from 0.98 to 1.00)
 */
export const heroVisualVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.65,
      delay: 0.08,
      ease: MOTION_EASINGS.easeOutPunch,
    },
  },
};

/**
 * Supporting Image Reveal on Scroll (prevents layout shift, subtle zoom entrance)
 */
export const imageRevealVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: MOTION_EASINGS.easeOut,
    },
  },
};

/**
 * Interactive Card Hover & Tap Feedback
 */
export const cardHoverMotion = {
  whileHover: {
    y: -3,
    transition: {
      duration: MOTION_DURATIONS.standard,
      ease: MOTION_EASINGS.easeOut,
    },
  },
  whileTap: {
    scale: 0.985,
    transition: {
      duration: MOTION_DURATIONS.press,
      ease: MOTION_EASINGS.easeOut,
    },
  },
};

/**
 * Tactile Button Hover & Press Feedback
 */
export const buttonMotionProps = {
  whileHover: {
    y: -1.5,
    transition: {
      duration: MOTION_DURATIONS.micro,
      ease: MOTION_EASINGS.easeOut,
    },
  },
  whileTap: {
    scale: 0.97,
    transition: {
      duration: MOTION_DURATIONS.press,
      ease: MOTION_EASINGS.easeOut,
    },
  },
};

/**
 * WhatsApp Pill Subtle Hover Lift
 */
export const whatsappHoverProps = {
  whileHover: {
    scale: 1.03,
    y: -1,
    transition: {
      duration: MOTION_DURATIONS.micro,
      ease: MOTION_EASINGS.easeOut,
    },
  },
  whileTap: {
    scale: 0.96,
  },
};

/**
 * FAQ Accordion Expand & Collapse
 */
export const accordionContentVariants: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.25, ease: MOTION_EASINGS.easeDrawer },
      opacity: { duration: 0.15, ease: "linear" },
    },
  },
  open: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { duration: 0.3, ease: MOTION_EASINGS.easeOutPunch },
      opacity: { duration: 0.22, delay: 0.05, ease: "easeOut" },
    },
  },
};

/**
 * Subtle Page Entrance Transition
 */
export const pageEntranceVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.32,
      ease: MOTION_EASINGS.easeOut,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.15,
      ease: "easeIn",
    },
  },
};
