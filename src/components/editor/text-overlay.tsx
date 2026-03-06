"use client";

import { motion, type TargetAndTransition } from "framer-motion";
import type { TextLayer } from "@/types/editor";
import { cn } from "@/lib/utils";

interface TextOverlayProps {
  layer: TextLayer;
  currentTime: number;
  isPreview?: boolean;
  className?: string;
}

export function TextOverlay({
  layer,
  currentTime,
  isPreview = false,
  className,
}: TextOverlayProps) {
  const isVisible =
    currentTime >= layer.startTime && currentTime <= layer.endTime;

  if (!isVisible && !isPreview) return null;

  const getAnimationProps = (): TargetAndTransition => {
    const activeAnimations = layer.animations.filter(
      (anim) =>
        currentTime >= layer.startTime + anim.startTime &&
        currentTime <= layer.startTime + anim.startTime + anim.duration
    );

    let animationProps: TargetAndTransition = {};

    activeAnimations.forEach((anim) => {
      const progress =
        (currentTime - (layer.startTime + anim.startTime)) / anim.duration;

      switch (anim.type) {
        case "fadeIn":
          animationProps.opacity = progress;
          break;
        case "fadeOut":
          animationProps.opacity = 1 - progress;
          break;
        case "slideIn":
          const slideDistance = anim.distance || 50;
          if (anim.direction === "up") {
            animationProps.y = slideDistance * (1 - progress);
          } else if (anim.direction === "down") {
            animationProps.y = -slideDistance * (1 - progress);
          } else if (anim.direction === "left") {
            animationProps.x = slideDistance * (1 - progress);
          } else if (anim.direction === "right") {
            animationProps.x = -slideDistance * (1 - progress);
          } else {
            animationProps.y = slideDistance * (1 - progress);
          }
          break;
        case "scaleIn":
          const fromScale = anim.scale?.from || 0.8;
          const toScale = anim.scale?.to || 1;
          animationProps.scale = fromScale + (toScale - fromScale) * progress;
          break;
        case "typewriter":
          const charCount = Math.floor(layer.content.length * progress);
          animationProps.clipPath = `inset(0 ${100 - (charCount / layer.content.length) * 100}% 0 0)`;
          break;
      }
    });

    return animationProps;
  };

  const getGradientStyle = () => {
    if (!layer.gradient) return {};

    const { type, colors, angle = 135 } = layer.gradient;
    let background = "";

    if (type === "linear") {
      background = `linear-gradient(${angle}deg, ${colors.join(", ")})`;
    } else if (type === "radial") {
      background = `radial-gradient(circle, ${colors.join(", ")})`;
    }

    return {
      background,
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
    };
  };

  const getEffectsStyle = () => {
    let filters: string[] = [];
    let textShadow = layer.textShadow || "";

    layer.effects.forEach((effect) => {
      if (!effect.enabled) return;

      switch (effect.type) {
        case "blur":
          filters.push(`blur(${effect.value}px)`);
          break;
        case "glow":
          textShadow = `0 0 ${effect.value}px ${effect.color || "#7c3aed"}`;
          break;
      }
    });

    return {
      filter: filters.length > 0 ? filters.join(" ") : undefined,
      textShadow: textShadow || undefined,
    };
  };

  const textStyle: React.CSSProperties = {
    fontSize: layer.fontSize,
    fontFamily: layer.fontFamily,
    fontWeight: layer.fontWeight,
    color: layer.gradient ? undefined : layer.color,
    textAlign: layer.textAlign,
    lineHeight: layer.lineHeight,
    letterSpacing: `${layer.letterSpacing}em`,
    ...getGradientStyle(),
    ...getEffectsStyle(),
  };

  const animationProps = isPreview ? {} : getAnimationProps();

  return (
    <motion.div
      className={cn("absolute whitespace-pre-wrap", className)}
      style={{
        left: layer.position.x,
        top: layer.position.y,
        width: layer.size.width,
        height: layer.size.height,
        opacity: layer.opacity,
        transform: `rotate(${layer.rotation}deg)`,
      }}
      animate={animationProps}
      transition={{ duration: 0.05, ease: "linear" }}
    >
      <div style={textStyle}>{layer.content}</div>
    </motion.div>
  );
}

// Text animation presets
export const textAnimationPresets = {
  fadeIn: {
    type: "fadeIn" as const,
    startTime: 0,
    duration: 0.5,
    easing: "easeOut" as const,
  },
  slideUp: {
    type: "slideIn" as const,
    startTime: 0,
    duration: 0.6,
    easing: "easeOut" as const,
    direction: "up" as const,
    distance: 30,
  },
  scaleIn: {
    type: "scaleIn" as const,
    startTime: 0,
    duration: 0.4,
    easing: "easeOut" as const,
    scale: { from: 0.9, to: 1 },
  },
  typewriter: {
    type: "typewriter" as const,
    startTime: 0,
    duration: 2,
    easing: "linear" as const,
  },
};

// Default text layer factory
export function createTextLayer(
  content: string,
  options: Partial<Omit<TextLayer, "id" | "type" | "content">> = {}
): Omit<TextLayer, "id"> {
  return {
    type: "text",
    name: content.substring(0, 20) + (content.length > 20 ? "..." : ""),
    content,
    visible: true,
    locked: false,
    opacity: 1,
    position: { x: 100, y: 100 },
    size: { width: 600, height: 100 },
    rotation: 0,
    startTime: 0,
    endTime: 5,
    animations: [],
    effects: [],
    fontSize: 48,
    fontFamily: "var(--font-geist-sans)",
    fontWeight: 600,
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 1.2,
    letterSpacing: 0,
    ...options,
  };
}

// Gradial capability text presets for showcasing features
export const capabilityPresets: Record<string, {
  content: string;
  fontSize: number;
  fontWeight: number;
  color?: string;
  gradient?: {
    type: "linear" | "radial";
    colors: string[];
    angle?: number;
  };
}> = {
  aiGeneration: {
    content: "AI-Powered Content Generation",
    fontSize: 42,
    fontWeight: 700,
    gradient: {
      type: "linear",
      colors: ["#7c3aed", "#3b82f6", "#06b6d4"],
      angle: 135,
    },
  },
  multiChannel: {
    content: "Multi-Channel Distribution",
    fontSize: 38,
    fontWeight: 600,
    color: "#ffffff",
  },
  brandConsistency: {
    content: "Brand Consistency at Scale",
    fontSize: 40,
    fontWeight: 700,
    gradient: {
      type: "linear",
      colors: ["#f59e0b", "#ef4444", "#ec4899"],
      angle: 90,
    },
  },
  analytics: {
    content: "Real-Time Analytics & Insights",
    fontSize: 36,
    fontWeight: 600,
    color: "#06b6d4",
  },
  automation: {
    content: "Workflow Automation",
    fontSize: 40,
    fontWeight: 700,
    color: "#22c55e",
  },
  personalization: {
    content: "1:1 Personalization",
    fontSize: 44,
    fontWeight: 700,
    gradient: {
      type: "linear",
      colors: ["#ec4899", "#8b5cf6"],
      angle: 135,
    },
  },
  integrations: {
    content: "Enterprise Integrations",
    fontSize: 38,
    fontWeight: 600,
    color: "#ffffff",
  },
  collaboration: {
    content: "Team Collaboration",
    fontSize: 36,
    fontWeight: 600,
    color: "#3b82f6",
  },
};
