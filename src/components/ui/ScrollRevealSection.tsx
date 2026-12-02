"use client";

/**
 * Key2Drive Framer Motion Scroll Reveal & Motion Primitives
 * Powered by Motion for React (framer-motion).
 * Supports viewport triggers, direction offsets, staggered grids, and reduced-motion preferences.
 * Path: src/components/ui/ScrollRevealSection.tsx
 */

import React from "react";
import { motion, useReducedMotion, type Variants, type HTMLMotionProps } from "framer-motion";
import {
  fadeUpVariants,
  fadeInVariants,
  staggerContainerVariants,
  staggerItemVariants,
  imageRevealVariants,
} from "@/lib/motion/variants";
import { MOTION_EASINGS } from "@/lib/motion/motionTokens";

export interface ScrollRevealProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right" | "fade" | "scale";
  delayMs?: number;
  durationMs?: number;
  threshold?: number;
  once?: boolean;
  viewportMargin?: string;
}

export default function ScrollRevealSection({
  children,
  className = "",
  direction = "up",
  delayMs = 0,
  durationMs = 500,
  once = true,
  viewportMargin = "-40px",
  ...props
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  // If user prefers reduced motion, render immediately without spatial offsets
  if (shouldReduceMotion) {
    return (
      <div className={className} {...(props as any)}>
        {children}
      </div>
    );
  }

  const durationSec = durationMs / 1000;
  const delaySec = delayMs / 1000;

  // Custom directional variants
  const getVariants = (): Variants => {
    switch (direction) {
      case "fade":
        return {
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { duration: durationSec, delay: delaySec, ease: "easeOut" },
          },
        };
      case "scale":
        return {
          hidden: { opacity: 0, scale: 0.98 },
          visible: {
            opacity: 1,
            scale: 1,
            transition: { duration: durationSec, delay: delaySec, ease: MOTION_EASINGS.easeOut },
          },
        };
      case "down":
        return {
          hidden: { opacity: 0, y: -20 },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration: durationSec, delay: delaySec, ease: MOTION_EASINGS.easeOut },
          },
        };
      case "left":
        return {
          hidden: { opacity: 0, x: 20 },
          visible: {
            opacity: 1,
            x: 0,
            transition: { duration: durationSec, delay: delaySec, ease: MOTION_EASINGS.easeOut },
          },
        };
      case "right":
        return {
          hidden: { opacity: 0, x: -20 },
          visible: {
            opacity: 1,
            x: 0,
            transition: { duration: durationSec, delay: delaySec, ease: MOTION_EASINGS.easeOut },
          },
        };
      case "up":
      default:
        return {
          hidden: { opacity: 0, y: 20 },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration: durationSec, delay: delaySec, ease: MOTION_EASINGS.easeOut },
          },
        };
    }
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: viewportMargin }}
      variants={getVariants()}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reusable Section Motion Wrapper
 */
export function MotionSection({
  children,
  className = "",
  delay = 0,
  ...props
}: Omit<HTMLMotionProps<"section">, "children"> & { children?: React.ReactNode; delay?: number }) {
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <section className={className}>{children}</section>;
  }

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.5,
            delay,
            ease: MOTION_EASINGS.easeOut,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.section>
  );
}

/**
 * Stagger Container for Grids and Lists
 */
export function MotionStagger({
  children,
  className = "",
  staggerDelay = 0.08,
  delayChildren = 0.04,
  ...props
}: Omit<HTMLMotionProps<"div">, "children"> & { children?: React.ReactNode; staggerDelay?: number; delayChildren?: number }) {
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Child item inside a MotionStagger container
 */
export function MotionItem({
  children,
  className = "",
  ...props
}: Omit<HTMLMotionProps<"div">, "children"> & { children?: React.ReactNode }) {
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div variants={staggerItemVariants} className={className} {...props}>
      {children}
    </motion.div>
  );
}

/**
 * Animated Section Heading with subtle upward glide
 */
export function MotionHeading({
  children,
  className = "",
  ...props
}: Omit<HTMLMotionProps<"div">, "children"> & { children?: React.ReactNode }) {
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-30px" }}
      variants={fadeUpVariants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth Image Reveal Container
 */
export function MotionImage({
  children,
  className = "",
  ...props
}: Omit<HTMLMotionProps<"div">, "children"> & { children?: React.ReactNode }) {
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={imageRevealVariants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
