"use client";

import React from "react";
import { Star, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

export function OnboardingTab() {
  const qaData = [
    {
      question: "What problem are you trying to solve?",
      answer: "Central reporting across all cafe locations",
    },
    {
      question: "How many locations need rollout?",
      answer: "6 cafes now, 2 more planned this year",
    },
    {
      question: "Current system or workflow?",
      answer: "Legacy POS plus weekly spreadsheet reconciliation",
    },
    {
      question: "Target launch timeline?",
      answer: "Pilot within 30 days, full rollout next quarter",
    },
  ];

  return (
    <div className="flex flex-col gap-[20px]">
      <div className="rounded-[16px] border-0 bg-gradient-to-br from-[#F4F3FF] to-[#FBF7FF] p-[18px_20px] shadow-[0_4px_20px_rgba(91,87,224,0.05)]">
        <div className="flex items-center gap-[6px] mb-2.5">
          <Star className="size-[14px] text-[#5B57E0] fill-[#5B57E0]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#5B57E0]">
            AI Summary
          </span>
        </div>
        <p className="text-[15px] leading-[1.65] text-[#4F4D69]">
          High-intent inbound lead evaluating a multi-location POS rollout. Opened the proposal 3× and revisited pricing — strong buying signal. Wants co-founder sign-off before EOW; a short ROI recap could unblock the deal.
        </p>
      </div>

      {/* Onboarding Q&A Container Card */}
      <Card className="rounded-[16px] border-0 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.05)] ring-0 p-[20px] gap-0">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-[12px]">
            {/* Help circle container */}
            <div className="flex size-[36px] items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
              <HelpCircle className="size-[18px]" />
            </div>
            <div className="flex flex-col gap-[2px]">
              <span className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#8A8B96]">
                Onboarding Q&A
              </span>
              <span className="text-[13.5px] font-bold text-[#8A8B96]">
                Captured from the demo request form
              </span>
            </div>
          </div>
          {/* Badge */}
          <span className="bg-[#EFF6FF] text-[#2563EB] text-[13px] font-bold px-3 py-[5px] rounded-full shrink-0">
            4 answers
          </span>
        </div>

        {/* 2x2 Question Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {qaData.map((item, idx) => (
            <div
              key={idx}
              className="rounded-[12px] border border-[#E8E9F0] bg-white p-[14px_16px] flex flex-col gap-1.5 hover:border-slate-300 transition-colors"
            >
              <span className="text-[13px] font-bold text-[#8A8B96]">
                {item.question}
              </span>
              <span className="text-[15px] font-bold text-[#1E293B] leading-tight">
                {item.answer}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}