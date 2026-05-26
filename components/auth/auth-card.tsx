"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuthCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** When true, shows loading overlay and reduces interactivity */
  isLoading?: boolean;
  /** When true, shows success overlay (e.g. "Welcome back" before redirect) */
  showSuccessOverlay?: boolean;
}

const AuthCard = React.forwardRef<HTMLDivElement, AuthCardProps>(
  ({ className, children, isLoading = false, showSuccessOverlay = false, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as const }}
        className={cn("relative w-full", className)}
      >
        {/* Gradient glow layer behind card */}
        <div
          className="absolute -inset-px rounded-[22px] bg-gradient-to-r from-indigo-500/20 via-violet-500/15 to-purple-500/20 blur-xl opacity-60 -z-10"
          aria-hidden
        />
        <div
          className={cn(
            "relative w-full rounded-2xl sm:rounded-3xl border border-white/20 dark:border-white/10",
            "bg-white/70 dark:bg-white/5 backdrop-blur-xl",
            "shadow-2xl shadow-black/10 dark:shadow-black/30",
            "p-8 sm:p-10",
            "transition-all duration-300",
            isLoading && "opacity-90 pointer-events-none select-none"
          )}
        >
          {children}
          {isLoading && (
            <div
              className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-white/30 dark:bg-black/15 backdrop-blur-sm cursor-not-allowed flex items-center justify-center"
              aria-hidden
            >
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                <span className="text-xs text-muted-foreground animate-pulse">Just a moment</span>
              </div>
            </div>
          )}
          {showSuccessOverlay && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-emerald-500/10 dark:bg-emerald-500/20 backdrop-blur-sm flex flex-col items-center justify-center gap-2"
              aria-live="polite"
              aria-atomic="true"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="h-12 w-12 rounded-full bg-emerald-500/20 dark:bg-emerald-500/30 flex items-center justify-center"
              >
                <Check className="h-6 w-6 text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />
              </motion.div>
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Welcome back 👋
              </span>
            </motion.div>
          )}
        </div>
      </motion.div>
    );
  }
);

AuthCard.displayName = "AuthCard";

export { AuthCard };
