"use client";

import React from "react";
import { ArrowRight, Globe, X } from "lucide-react";
import { REGION_LIST } from "@/lib/regions";
import { useStorefront } from "./StorefrontProvider";
import { LamaLogo } from "./LamaLogo";

export function CountrySelectorModal() {
  const { isRegionModalOpen, closeRegionModal, selectRegion, region } =
    useStorefront();

  if (!isRegionModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="region-selector-title"
      onClick={() => closeRegionModal(true)}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[500px] bg-white border border-[#E8E8E1] px-7 py-10 md:px-11 md:py-12 text-center"
      >
        <button
          type="button"
          onClick={() => closeRegionModal(true)}
          aria-label="Close region selector and continue to Global store"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center text-black hover:opacity-60 transition-opacity cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.25} />
        </button>

        <div className="flex justify-center mb-6">
          <LamaLogo size="md" />
        </div>

        <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2 flex items-center justify-center gap-1.5">
          <Globe className="w-3.5 h-3.5" strokeWidth={1.25} />
          <span>lamaretail.com</span>
        </p>

        <h2
          id="region-selector-title"
          className="font-editorial text-[24px] md:text-[27px] tracking-[0.06em] uppercase text-black mb-2"
        >
          Select Your Region
        </h2>

        <p className="text-[13.5px] font-light text-[#595955] leading-relaxed mb-8">
          Choose your shipping destination for localized currency, pricing, and
          delivery thresholds.
        </p>

        <div className="flex flex-col gap-3">
          {REGION_LIST.map((cfg) => {
            const isActive = region === cfg.code;
            return (
              <button
                key={cfg.code}
                type="button"
                onClick={() => void selectRegion(cfg.code)}
                className={`group w-full flex items-center justify-between px-5 py-4 border text-left transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#E8E8E1] bg-white text-black hover:border-[#111111]"
                }`}
              >
                <div>
                  <div className="text-[13px] font-medium uppercase tracking-[0.18em]">
                    {cfg.name}
                    <span
                      className={`ml-2 text-[11px] font-light tracking-[0.12em] ${
                        isActive ? "text-white/75" : "text-[#595955]"
                      }`}
                    >
                      ({cfg.currencyCode})
                    </span>
                  </div>
                  <div
                    className={`text-[11px] tracking-[0.06em] mt-0.5 ${
                      isActive ? "text-white/70" : "text-[#777772]"
                    }`}
                  >
                    {cfg.domainLabel}
                  </div>
                </div>
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.35}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void selectRegion("int")}
          className="mt-6 text-[11px] uppercase tracking-[0.18em] text-[#595955] hover:text-black underline underline-offset-4 cursor-pointer"
        >
          Continue to Global Store (int.lamaretail.com)
        </button>
      </div>
    </div>
  );
}
