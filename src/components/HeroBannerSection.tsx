"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroSlideDTO } from "@/lib/types";

interface HeroBannerSectionProps {
  slides: HeroSlideDTO[];
  isPrimary?: boolean;
}

export function HeroBannerSection({
  slides,
  isPrimary = false,
}: HeroBannerSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const hasMultiple = slides.length > 1;

  useEffect(() => {
    if (!hasMultiple || isPaused) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(id);
  }, [hasMultiple, isPaused, slides.length]);

  const slide = slides[activeIndex] ?? slides[0];
  if (!slide) return null;

  const isLower = slide.textPosition === "lower-center";

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      aria-label={slide.title}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`relative w-full overflow-hidden bg-[#1a1a18] ${
        isPrimary
          ? "h-[76vh] min-h-[520px] max-h-[820px]"
          : "h-[64vh] min-h-[430px] max-h-[720px]"
      }`}
    >
      {/* Background editorial photograph */}
      {slides.map((s, idx) => (
        <div
          key={`${s.imageUrl}-${idx}`}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            idx === activeIndex ? "opacity-100 z-0" : "opacity-0 -z-10"
          }`}
        >
          <img
            src={s.imageUrl}
            alt={s.imageAlt}
            loading={isPrimary && idx === 0 ? "eager" : "lazy"}
            className={`w-full h-full object-cover ${
              s.imageUrl.includes("hero-shoes")
                ? "object-[center_70%]"
                : s.imageUrl.includes("hero-bags")
                ? "object-center"
                : "object-top"
            }`}
          />
        </div>
      ))}

      {/* Subtle dark editorial gradient scrim for guaranteed white-text legibility */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 z-10 pointer-events-none ${
          isLower
            ? "bg-gradient-to-t from-black/65 via-black/20 to-transparent"
            : "bg-gradient-to-t from-black/40 via-black/30 to-black/15"
        }`}
      />

      {/* Centered / Lower-Center Editorial Typography Overlay */}
      <div
        className={`relative z-20 w-full h-full max-w-[1280px] mx-auto px-6 flex flex-col items-center text-center ${
          isLower ? "justify-end pb-14 md:pb-24" : "justify-center"
        }`}
      >
        {slide.eyebrow && (
          <p className="font-sans text-[12px] md:text-[13px] font-normal uppercase tracking-[0.28em] text-white/95 mb-2.5">
            {slide.eyebrow}
          </p>
        )}

        {isPrimary ? (
          <h1 className="font-editorial text-white text-[34px] sm:text-[46px] md:text-[58px] lg:text-[66px] leading-[1.08] tracking-[0.08em] uppercase max-w-[960px]">
            {slide.title}
          </h1>
        ) : (
          <h2 className="font-editorial text-white text-[34px] sm:text-[46px] md:text-[56px] lg:text-[64px] leading-[1.08] tracking-[0.1em] uppercase max-w-[900px]">
            {slide.title}
          </h2>
        )}

        {slide.subtitle && (
          <p className="font-sans text-white/95 text-[12px] sm:text-[13.5px] font-normal uppercase tracking-[0.26em] mt-3.5 md:mt-4">
            {slide.subtitle}
          </p>
        )}

        {(slide.ctaPrimaryLabel || slide.ctaSecondaryLabel) && (
          <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-10 mt-6 md:mt-8">
            {slide.ctaPrimaryLabel && slide.ctaPrimaryHref && (
              <Link href={slide.ctaPrimaryHref} className="hero-cta-link">
                {slide.ctaPrimaryLabel}
              </Link>
            )}
            {slide.ctaSecondaryLabel && slide.ctaSecondaryHref && (
              <Link href={slide.ctaSecondaryHref} className="hero-cta-link">
                {slide.ctaSecondaryLabel}
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Carousel arrows & dots when multi-slide */}
      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous hero slide"
            className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.2} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next hero slide"
            className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" strokeWidth={1.2} />
          </button>
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-[2px] transition-all cursor-pointer ${
                  idx === activeIndex
                    ? "w-8 bg-white"
                    : "w-4 bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
