"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
          {
            // Variants
            "bg-gradient-to-r from-primary-700 to-secondary-600 text-white shadow-glow-primary hover:shadow-[0_6px_20px_rgba(124,58,237,0.4)] hover:-translate-y-0.5":
              variant === "primary",
            "bg-white/10 border border-white/20 text-white hover:bg-white/15 hover:border-white/30":
              variant === "secondary",
            "bg-transparent text-white/70 hover:text-white hover:bg-white/5":
              variant === "ghost",
            "bg-red-600/80 text-white hover:bg-red-600":
              variant === "danger",
            // Sizes
            "px-3 py-1.5 text-sm rounded-md": size === "sm",
            "px-4 py-2 text-sm rounded-lg": size === "md",
            "px-6 py-3 text-base rounded-lg": size === "lg",
            "p-2 rounded-lg": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
