"use client";

import { motion } from "framer-motion";
import { useEditorStore } from "@/store/editor-store";
import type { GradientConfig } from "@/types/editor";

interface GradientBackgroundProps {
  gradient?: GradientConfig;
  width?: number;
  height?: number;
  className?: string;
}

export function GradientBackground({
  gradient,
  width,
  height,
  className = "",
}: GradientBackgroundProps) {
  const { project } = useEditorStore();
  const config = gradient || project.gradient;

  if (!config) {
    return (
      <div
        className={`bg-neutral-950 ${className}`}
        style={{ width, height }}
      />
    );
  }

  const getGradientStyle = () => {
    const { type, colors, angle = 135 } = config;

    if (type === "linear") {
      return {
        background: `linear-gradient(${angle}deg, ${colors.join(", ")})`,
      };
    }

    if (type === "radial") {
      return {
        background: `radial-gradient(circle at center, ${colors.join(", ")})`,
      };
    }

    if (type === "mesh") {
      const meshGradients = colors.map((color, index) => {
        const positions = [
          "at 40% 20%",
          "at 80% 0%",
          "at 0% 50%",
          "at 80% 100%",
          "at 20% 80%",
        ];
        const pos = positions[index % positions.length];
        return `radial-gradient(${pos}, ${color}40 0px, transparent 50%)`;
      });
      return {
        background: `${meshGradients.join(", ")}, #0a0a0a`,
      };
    }

    return { background: colors[0] || "#0a0a0a" };
  };

  const animationVariants = config.animated
    ? {
        animate: {
          backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
        },
        transition: {
          duration: config.animationDuration || 10,
          repeat: Infinity,
          ease: "linear" as const,
        },
      }
    : {};

  return (
    <motion.div
      className={`${className}`}
      style={{
        ...getGradientStyle(),
        width,
        height,
        backgroundSize: config.animated ? "400% 400%" : "100% 100%",
      }}
      {...animationVariants}
    />
  );
}

// Preset gradient configurations
export const gradientPresets: Record<string, GradientConfig> = {
  purpleBlue: {
    type: "linear",
    colors: ["#7c3aed", "#3b82f6", "#06b6d4"],
    angle: 135,
    animated: true,
    animationDuration: 15,
  },
  sunset: {
    type: "linear",
    colors: ["#f97316", "#ec4899", "#8b5cf6"],
    angle: 135,
    animated: true,
    animationDuration: 12,
  },
  ocean: {
    type: "linear",
    colors: ["#0ea5e9", "#06b6d4", "#10b981"],
    angle: 180,
    animated: true,
    animationDuration: 10,
  },
  midnight: {
    type: "linear",
    colors: ["#1e1b4b", "#312e81", "#4c1d95"],
    angle: 135,
    animated: false,
  },
  aurora: {
    type: "mesh",
    colors: ["#7c3aed", "#3b82f6", "#06b6d4", "#10b981"],
    animated: true,
    animationDuration: 20,
  },
  neon: {
    type: "radial",
    colors: ["#f0abfc", "#c084fc", "#7c3aed", "#0a0a0a"],
    animated: true,
    animationDuration: 8,
  },
  minimal: {
    type: "linear",
    colors: ["#18181b", "#27272a"],
    angle: 180,
    animated: false,
  },
};
