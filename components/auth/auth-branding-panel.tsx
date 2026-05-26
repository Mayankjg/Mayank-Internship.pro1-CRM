"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { AuthDashboardPreview } from "./auth-dashboard-preview";

const EASE = [0.22, 1, 0.36, 1] as const;

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.08,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.35, ease: EASE },
    },
};

export function AuthBrandingPanel() {
    return (
        <div className="relative hidden w-0 flex-1 lg:flex lg:w-1/2 flex-col justify-center overflow-hidden">
            {/* Animated gradient background */}
            <div
                className="absolute inset-0 bg-gradient-to-br from-gray-950 via-gray-900 to-slate-900"
                aria-hidden
            />
            {/* Radial depth gradients */}
            <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,119,198,0.2),transparent_50%)]"
                aria-hidden
            />
            <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_50%,rgba(99,102,241,0.12),transparent_50%)]"
                aria-hidden
            />
            <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_40%_30%_at_20%_80%,rgba(139,92,246,0.1),transparent_50%)]"
                aria-hidden
            />

            {/* Blurred glowing orbs */}
            <div
                className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-indigo-500/30 blur-[80px] animate-pulse"
                aria-hidden
                style={{ animationDuration: "4s" }}
            />
            <div
                className="absolute top-1/2 -right-32 h-48 w-48 rounded-full bg-violet-500/25 blur-[70px]"
                aria-hidden
            />
            <div
                className="absolute bottom-1/4 -left-16 h-40 w-40 rounded-full bg-blue-500/20 blur-[60px]"
                aria-hidden
                style={{ animation: "pulse 5s ease-in-out infinite" }}
            />

            {/* Refined noise overlay */}
            <div
                className="absolute inset-0 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"
                aria-hidden
            />

            <div className="absolute inset-0 p-12 xl:p-20 flex flex-col justify-between z-10">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-col"
                >
                    <motion.div
                        variants={itemVariants}
                        className="flex items-center gap-3 mb-8"
                    >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-lg shadow-black/25 ring-1 ring-white/10 backdrop-blur-sm">
                            <Image
                                src="/favicon.ico"
                                alt=""
                                width={48}
                                height={48}
                                className="size-full object-contain p-1"
                                unoptimized
                                priority
                            />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-white">
                            FoodChow Sales CRM
                        </h1>
                    </motion.div>

                    <motion.h2
                        variants={itemVariants}
                        className="text-3xl xl:text-4xl font-bold tracking-tight text-white mb-4 leading-tight"
                    >
                        Build Revenue Engines,
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400">
                            Not Pipelines.
                        </span>
                    </motion.h2>

                    <motion.p
                        variants={itemVariants}
                        className="text-base text-gray-400 max-w-sm leading-relaxed"
                    >
                        AI-powered CRM designed for high-performance sales teams.
                    </motion.p>
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ delayChildren: 0.2 }}
                    className="mt-10"
                >
                    <AuthDashboardPreview />
                </motion.div>
            </div>
        </div>
    );
}
