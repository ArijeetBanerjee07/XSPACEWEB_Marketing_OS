import React from "react";
import { cn } from "@/lib/utils";

interface GradientBadgeProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  variant?: "dark" | "blue" | "light";
}

export function GradientBadge({
  children,
  icon,
  className,
  variant = "light",
}: GradientBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors duration-200",
        variant === "light" &&
          "bg-slate-100/90 border border-slate-200/90 text-[#061124] shadow-2xs",
        variant === "blue" &&
          "bg-pink-50/80 border border-pink-200/70 text-[#DB2777]",
        variant === "dark" &&
          "bg-[#061124] border border-slate-800 text-white shadow-2xs",
        className
      )}
    >
      {icon && <span className="text-[#F97316]">{icon}</span>}
      <span>{children}</span>
    </div>
  );
}
