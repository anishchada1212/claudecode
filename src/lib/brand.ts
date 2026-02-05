// Brand Configuration for Gradial Design System
// Update these values based on your Figma design system

export const brand = {
  name: "Gradial",
  tagline: "Agentic Marketing",

  colors: {
    // Primary colors - Purple/Violet spectrum (AI/Tech aesthetic)
    primary: {
      50: "#faf5ff",
      100: "#f3e8ff",
      200: "#e9d5ff",
      300: "#d8b4fe",
      400: "#c084fc",
      500: "#a855f7",
      600: "#9333ea",
      700: "#7c3aed",
      800: "#6b21a8",
      900: "#581c87",
      950: "#3b0764",
    },
    // Secondary colors - Blue spectrum
    secondary: {
      50: "#eff6ff",
      100: "#dbeafe",
      200: "#bfdbfe",
      300: "#93c5fd",
      400: "#60a5fa",
      500: "#3b82f6",
      600: "#2563eb",
      700: "#1d4ed8",
      800: "#1e40af",
      900: "#1e3a8a",
      950: "#172554",
    },
    // Accent colors - Cyan/Teal
    accent: {
      50: "#ecfeff",
      100: "#cffafe",
      200: "#a5f3fc",
      300: "#67e8f9",
      400: "#22d3ee",
      500: "#06b6d4",
      600: "#0891b2",
      700: "#0e7490",
      800: "#155e75",
      900: "#164e63",
      950: "#083344",
    },
    // Neutral colors
    neutral: {
      50: "#fafafa",
      100: "#f5f5f5",
      200: "#e5e5e5",
      300: "#d4d4d4",
      400: "#a3a3a3",
      500: "#737373",
      600: "#525252",
      700: "#404040",
      800: "#262626",
      900: "#171717",
      950: "#0a0a0a",
    },
    // Semantic colors
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
    info: "#3b82f6",
  },

  gradients: {
    // Primary brand gradient
    primary: "linear-gradient(135deg, #7c3aed 0%, #3b82f6 50%, #06b6d4 100%)",
    primaryHover: "linear-gradient(135deg, #6b21a8 0%, #2563eb 50%, #0891b2 100%)",

    // Purple to blue
    purpleBlue: "linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)",

    // Blue to cyan
    blueCyan: "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)",

    // Dark gradient for backgrounds
    darkPrimary: "linear-gradient(135deg, #0a0a0a 0%, #171717 50%, #1e1e2e 100%)",
    darkPurple: "linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #0a0a2a 100%)",

    // Mesh gradients for dynamic backgrounds
    mesh1: "radial-gradient(at 40% 20%, #7c3aed 0px, transparent 50%), radial-gradient(at 80% 0%, #3b82f6 0px, transparent 50%), radial-gradient(at 0% 50%, #06b6d4 0px, transparent 50%)",
    mesh2: "radial-gradient(at 0% 0%, #a855f7 0px, transparent 50%), radial-gradient(at 100% 100%, #3b82f6 0px, transparent 50%), radial-gradient(at 50% 50%, #06b6d4 0px, transparent 50%)",

    // Animated gradient angles
    animated: [
      { from: "#7c3aed", to: "#3b82f6", angle: 45 },
      { from: "#3b82f6", to: "#06b6d4", angle: 90 },
      { from: "#06b6d4", to: "#7c3aed", angle: 135 },
    ],
  },

  typography: {
    fontFamily: {
      sans: "'Geist', system-ui, -apple-system, sans-serif",
      mono: "'Geist Mono', 'SF Mono', 'Monaco', monospace",
    },
    fontSize: {
      xs: ["0.75rem", { lineHeight: "1rem" }],
      sm: ["0.875rem", { lineHeight: "1.25rem" }],
      base: ["1rem", { lineHeight: "1.5rem" }],
      lg: ["1.125rem", { lineHeight: "1.75rem" }],
      xl: ["1.25rem", { lineHeight: "1.75rem" }],
      "2xl": ["1.5rem", { lineHeight: "2rem" }],
      "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
      "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
      "5xl": ["3rem", { lineHeight: "1" }],
      "6xl": ["3.75rem", { lineHeight: "1" }],
      "7xl": ["4.5rem", { lineHeight: "1" }],
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },

  effects: {
    // Glassmorphism
    glass: {
      background: "rgba(255, 255, 255, 0.05)",
      backdropBlur: "blur(12px)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
    },
    glassDark: {
      background: "rgba(0, 0, 0, 0.3)",
      backdropBlur: "blur(12px)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
    },
    glassLight: {
      background: "rgba(255, 255, 255, 0.8)",
      backdropBlur: "blur(12px)",
      border: "1px solid rgba(255, 255, 255, 0.3)",
    },
    // Shadows
    glow: {
      primary: "0 0 40px rgba(124, 58, 237, 0.3)",
      secondary: "0 0 40px rgba(59, 130, 246, 0.3)",
      accent: "0 0 40px rgba(6, 182, 212, 0.3)",
    },
    shadow: {
      sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      md: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
    },
  },

  animation: {
    duration: {
      fast: 150,
      normal: 300,
      slow: 500,
    },
    easing: {
      default: "cubic-bezier(0.4, 0, 0.2, 1)",
      in: "cubic-bezier(0.4, 0, 1, 1)",
      out: "cubic-bezier(0, 0, 0.2, 1)",
      inOut: "cubic-bezier(0.4, 0, 0.2, 1)",
      bounce: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
    },
  },

  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem",
    "3xl": "4rem",
  },

  borderRadius: {
    sm: "0.25rem",
    md: "0.5rem",
    lg: "0.75rem",
    xl: "1rem",
    "2xl": "1.5rem",
    full: "9999px",
  },
} as const;

// Video export presets for social media
export const videoPresets = {
  linkedin: {
    landscape: { width: 1920, height: 1080, name: "LinkedIn Landscape (16:9)" },
    square: { width: 1080, height: 1080, name: "LinkedIn Square (1:1)" },
    portrait: { width: 1080, height: 1350, name: "LinkedIn Portrait (4:5)" },
  },
  twitter: {
    landscape: { width: 1920, height: 1080, name: "Twitter/X Landscape (16:9)" },
    square: { width: 1080, height: 1080, name: "Twitter/X Square (1:1)" },
  },
  instagram: {
    square: { width: 1080, height: 1080, name: "Instagram Square (1:1)" },
    portrait: { width: 1080, height: 1350, name: "Instagram Portrait (4:5)" },
    story: { width: 1080, height: 1920, name: "Instagram Story (9:16)" },
    reel: { width: 1080, height: 1920, name: "Instagram Reel (9:16)" },
  },
  youtube: {
    landscape: { width: 1920, height: 1080, name: "YouTube (16:9)" },
    short: { width: 1080, height: 1920, name: "YouTube Short (9:16)" },
  },
  tiktok: {
    portrait: { width: 1080, height: 1920, name: "TikTok (9:16)" },
  },
} as const;

export type BrandColors = typeof brand.colors;
export type BrandGradients = typeof brand.gradients;
export type VideoPreset = typeof videoPresets;
