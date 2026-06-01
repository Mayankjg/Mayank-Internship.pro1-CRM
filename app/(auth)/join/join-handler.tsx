"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, AlertCircle } from "lucide-react";
import { useJoinByEmail } from "@/hooks/use-invite";

interface JoinHandlerProps {
  token: string | null;
}

export function JoinHandler({ token }: JoinHandlerProps) {
  const router = useRouter();
  const { mutate: joinByEmail, isPending, isError, error } = useJoinByEmail();

  // Use a ref so the effect only fires once, even in React StrictMode (double-invoke)
  const hasFired = useRef(false);

  useEffect(() => {
    if (hasFired.current) return;

    if (!token) {
      // No token in URL → send to manual join form
      router.replace("/organization");
      return;
    }

    hasFired.current = true;
    // useJoinByEmail already handles:
    //  - setOrg in appStore on success
    //  - toast.success / toast.error
    //  - router.replace("/dashboard") on success
    joinByEmail({ token });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Error state ──────────────────────────────────────────────────────────────
  if (isError) {
    const message =
      (error as any)?.response?.data?.message ??
      (error as Error)?.message ??
      "This invitation link is invalid or has expired.";

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-5 max-w-sm w-full text-center p-8 rounded-2xl border border-destructive/30 bg-destructive/5"
      >
        <div className="p-4 rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Invitation Failed
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {message}
          </p>
        </div>
        <button
          onClick={() => router.replace("/organization")}
          className="mt-2 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
        >
          Try joining manually →
        </button>
      </motion.div>
    );
  }

  // ── Loading / pending state ───────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center gap-5 max-w-sm w-full text-center"
    >
      {/* Animated icon */}
      <div className="relative">
        <div className="p-5 rounded-2xl bg-primary/10 text-primary">
          <Mail className="h-10 w-10" />
        </div>
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-2xl border-2 border-primary/30 animate-ping" />
      </div>

      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          {isPending ? "Joining Organization…" : "Verifying Invitation…"}
        </h2>
        <p className="text-sm text-muted-foreground">
          Please wait while we verify your invitation link.
        </p>
      </div>

      {/* Spinner bar */}
      <div className="w-48 h-1 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
}
