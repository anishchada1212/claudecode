"use client";

import { motion } from "framer-motion";
import type { OverlayLayer, GradientConfig } from "@/types/editor";
import { cn } from "@/lib/utils";

interface GlassOverlayProps {
  layer?: OverlayLayer;
  variant?: "glass" | "gradient" | "solid" | "vignette";
  color?: string;
  gradient?: GradientConfig;
  blurAmount?: number;
  opacity?: number;
  className?: string;
  children?: React.ReactNode;
  animated?: boolean;
}

export function GlassOverlay({
  layer,
  variant = "glass",
  color,
  gradient,
  blurAmount = 12,
  opacity = 1,
  className,
  children,
  animated = false,
}: GlassOverlayProps) {
  const overlayType = layer?.overlayType || variant;
  const overlayColor = layer?.color || color;
  const overlayGradient = layer?.gradient || gradient;
  const overlayBlur = layer?.blurAmount || blurAmount;
  const overlayOpacity = layer?.opacity || opacity;

  const getOverlayStyle = (): React.CSSProperties => {
    switch (overlayType) {
      case "glass":
        return {
          background: "rgba(255, 255, 255, 0.05)",
          backdropFilter: `blur(${overlayBlur}px)`,
          WebkitBackdropFilter: `blur(${overlayBlur}px)`,
          border: "1px solid rgba(255, 255, 255, 0.1)",
        };

      case "gradient":
        if (!overlayGradient) {
          return {
            background: "linear-gradient(135deg, rgba(124, 58, 237, 0.3) 0%, rgba(59, 130, 246, 0.3) 100%)",
            backdropFilter: `blur(${overlayBlur}px)`,
            WebkitBackdropFilter: `blur(${overlayBlur}px)`,
          };
        }
        const { type, colors, angle = 135 } = overlayGradient;
        let gradientBg = "";
        if (type === "linear") {
          gradientBg = `linear-gradient(${angle}deg, ${colors.map((c) => `${c}80`).join(", ")})`;
        } else if (type === "radial") {
          gradientBg = `radial-gradient(circle, ${colors.map((c) => `${c}80`).join(", ")})`;
        }
        return {
          background: gradientBg,
          backdropFilter: `blur(${overlayBlur}px)`,
          WebkitBackdropFilter: `blur(${overlayBlur}px)`,
        };

      case "solid":
        return {
          background: overlayColor || "rgba(0, 0, 0, 0.5)",
        };

      case "vignette":
        return {
          background: `radial-gradient(ellipse at center, transparent 0%, ${overlayColor || "rgba(0, 0, 0, 0.8)"} 100%)`,
        };

      default:
        return {};
    }
  };

  const animationProps = animated
    ? {
        initial: { opacity: 0 },
        animate: { opacity: overlayOpacity },
        exit: { opacity: 0 },
        transition: { duration: 0.3 },
      }
    : {};

  return (
    <motion.div
      className={cn("absolute inset-0", className)}
      style={{
        ...getOverlayStyle(),
        opacity: animated ? undefined : overlayOpacity,
      }}
      {...animationProps}
    >
      {children}
    </motion.div>
  );
}

// Glass card component for UI elements that appear on top of video
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "dark" | "light" | "gradient";
  padding?: "sm" | "md" | "lg";
  rounded?: "sm" | "md" | "lg" | "xl" | "2xl";
  animated?: boolean;
}

export function GlassCard({
  children,
  className,
  variant = "default",
  padding = "md",
  rounded = "xl",
  animated = false,
}: GlassCardProps) {
  const variants = {
    default: "glass-card",
    dark: "glass-dark",
    light: "glass-light",
    gradient: "bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10",
  };

  const paddings = {
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
  };

  const roundeds = {
    sm: "rounded-md",
    md: "rounded-lg",
    lg: "rounded-xl",
    xl: "rounded-2xl",
    "2xl": "rounded-3xl",
  };

  const animationProps = animated
    ? {
        initial: { opacity: 0, y: 20, scale: 0.95 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 20, scale: 0.95 },
        transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] as const },
      }
    : {};

  return (
    <motion.div
      className={cn(variants[variant], paddings[padding], roundeds[rounded], className)}
      {...animationProps}
    >
      {children}
    </motion.div>
  );
}

// Lower thirds overlay for video captions/titles
interface LowerThirdProps {
  title: string;
  subtitle?: string;
  position?: "left" | "center" | "right";
  className?: string;
}

export function LowerThird({
  title,
  subtitle,
  position = "left",
  className,
}: LowerThirdProps) {
  const positions = {
    left: "left-8",
    center: "left-1/2 -translate-x-1/2",
    right: "right-8",
  };

  return (
    <motion.div
      className={cn(
        "absolute bottom-16",
        positions[position],
        className
      )}
      initial={{ opacity: 0, x: position === "left" ? -50 : position === "right" ? 50 : 0, y: 20 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
    >
      <GlassCard variant="dark" padding="md" rounded="lg">
        <div className="flex items-center gap-4">
          <div className="w-1 h-12 bg-gradient-to-b from-primary-500 to-secondary-500 rounded-full" />
          <div>
            <h3 className="text-xl font-semibold text-white">{title}</h3>
            {subtitle && (
              <p className="text-sm text-white/60 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// Corner badge overlay
interface CornerBadgeProps {
  icon?: React.ReactNode;
  text?: string;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  className?: string;
}

export function CornerBadge({
  icon,
  text,
  position = "top-right",
  className,
}: CornerBadgeProps) {
  const positions = {
    "top-left": "top-4 left-4",
    "top-right": "top-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "bottom-right": "bottom-4 right-4",
  };

  return (
    <motion.div
      className={cn("absolute", positions[position], className)}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.3 }}
    >
      <GlassCard variant="dark" padding="sm" rounded="lg">
        <div className="flex items-center gap-2">
          {icon}
          {text && <span className="text-sm font-medium text-white">{text}</span>}
        </div>
      </GlassCard>
    </motion.div>
  );
}
