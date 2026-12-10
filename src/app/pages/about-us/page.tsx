import React from "react";
import Link from "next/link";

export default function AboutUsPage() {
  return (
    <div className="w-full bg-white">
      <div className="relative w-full h-[52vh] min-h-[360px] max-h-[560px] overflow-hidden bg-[#1a1a18]">
        <img
          src="/images/hero-biggest-drop-2.jpg"
          alt="LAMA architectural fashion studio campaign"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black/35 flex flex-col items-center justify-center text-center px-6">
          <p className="text-[11.5px] uppercase tracking-[0.26em] text-white/90 mb-2">
            Our Story
          </p>
          <h1 className="font-editorial text-[36px] md:text-[52px] uppercase tracking-[0.1em] text-white">
            About LAMA
          </h1>
        </div>
      </div>

      <div className="max-w-[780px] mx-auto px-6 py-16 md:py-24 space-y-7 text-[15px] font-light text-[#222220] leading-[1.85]">
        <p className="font-editorial text-[22px] md:text-[26px] leading-snug text-black text-center mb-10">
          Contemporary minimalism rooted in thoughtful tailoring, natural
          materials, and enduring wardrobe proportions.
        </p>

        <p>
          Founded with a clear editorial perspective, LAMA designs ready-to-wear
          apparel, handcrafted leather footwear, and architectural accessories
          for women and men. Each collection balances relaxed everyday ease with
          sharp, modern silhouettes built to move effortlessly across seasons.
        </p>

        <p>
          We work closely with specialist mills and skilled leather artisans to
          craft breathable cotton poplins, brushed wool-blend outerwear, soft
          merino knitwear, and full-grain calfskin goods. Our neutral monochrome
          palette is intentional—allowing every garment and accessory to pair
          seamlessly with the rest of your wardrobe.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-10 my-10 border-t border-b border-[#E8E8E1] text-center">
          <div>
            <p className="font-editorial text-[28px] text-black">3</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#595955] mt-1">
              Regional Storefronts
            </p>
          </div>
          <div>
            <p className="font-editorial text-[28px] text-black">300+</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#595955] mt-1">
              Seasonal Silhouettes
            </p>
          </div>
          <div>
            <p className="font-editorial text-[28px] text-black">Global</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#595955] mt-1">
              Express Delivery
            </p>
          </div>
        </div>

        <div className="text-center pt-4">
          <Link href="/collections/new" className="btn-solid">
            Explore New Arrivals
          </Link>
        </div>
      </div>
    </div>
  );
}
