"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const COUNT_UP_DURATION = 1400;
const EASE = [0.22, 1, 0.36, 1] as const;

function useCountUp(end: number, duration: number, startOnMount: boolean) {
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (!startOnMount) return;
        let start: number;
        const step = (timestamp: number) => {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - (1 - progress) ** 2;
            setValue(Math.round(eased * end));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [end, duration, startOnMount]);

    return value;
}

export function AuthDashboardPreview() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 400);
        return () => clearTimeout(t);
    }, []);

    const revenue = useCountUp(12480, COUNT_UP_DURATION, mounted);
    const deals = useCountUp(8, COUNT_UP_DURATION * 0.6, mounted);
    const conversion = useCountUp(24, COUNT_UP_DURATION * 0.8, mounted);

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE, delay: 0.2 }}
            className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 shadow-xl"
        >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/5 to-transparent" aria-hidden />
            <div className="relative">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">
                    Today&apos;s snapshot
                </p>
                <div className="space-y-4">
                    <div>
                        <p className="text-2xl font-bold text-white tabular-nums">
                            ${revenue.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Revenue Today</p>
                    </div>
                    <div className="flex gap-6">
                        <div>
                            <p className="text-lg font-semibold text-white tabular-nums">{deals}</p>
                            <p className="text-xs text-gray-500">Deals Closed</p>
                        </div>
                        <div>
                            <p className="text-lg font-semibold text-emerald-400 tabular-nums">{conversion}%</p>
                            <p className="text-xs text-gray-500">Conversion</p>
                        </div>
                    </div>
                </div>
                {/* Simple SVG chart line */}
                <div className="mt-4 h-12 w-full">
                    <svg viewBox="0 0 200 40" className="w-full h-full" preserveAspectRatio="none">
                        <defs>
                            <linearGradient id="chartGradient" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="rgb(99, 102, 241)" stopOpacity="0.3" />
                                <stop offset="100%" stopColor="rgb(139, 92, 246)" stopOpacity="0.8" />
                            </linearGradient>
                        </defs>
                        <motion.path
                            d="M0,30 Q25,28 50,22 T100,18 T150,12 T200,8"
                            fill="none"
                            stroke="url(#chartGradient)"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0.5 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 1.2, ease: EASE, delay: 0.5 }}
                        />
                    </svg>
                </div>
            </div>
        </motion.div>
    );
}
