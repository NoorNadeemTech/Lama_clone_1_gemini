import React from "react";
import { getHomeSections } from "@/lib/catalog";
import { HeroBannerSection } from "@/components/HeroBannerSection";
import { FeaturedProductRail } from "@/components/FeaturedProductRail";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sections = await getHomeSections();

  if (sections.length === 0) {
    return (
      <div className="max-w-[900px] mx-auto px-6 py-28 text-center">
        <h1 className="font-editorial text-[32px] uppercase tracking-[0.1em] text-black mb-3">
          LAMA GLOBAL
        </h1>
        <p className="text-[14px] font-light text-[#595955]">
          Seasonal catalog is initializing. Please refresh shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white">
      {sections.map((section, idx) => (
        <React.Fragment key={section.sectionKey}>
          <HeroBannerSection slides={section.slides} isPrimary={idx === 0} />
          <FeaturedProductRail
            title={section.railTitle}
            viewAllHref={section.railViewAllHref}
            products={section.products}
          />
        </React.Fragment>
      ))}
    </div>
  );
}
