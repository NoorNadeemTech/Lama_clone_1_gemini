"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How do I choose between Pakistan, UAE, and Global stores?",
    a: "Use the region selector in the top announcement bar or footer at any time. Switching between Pakistan (PKR), UAE (AED), and Global (USD) automatically updates product pricing, currency symbols, and complimentary shipping thresholds.",
  },
  {
    q: "What is the free shipping threshold?",
    a: "Global orders above $80 USD qualify for complimentary express international shipping. Orders in the UAE qualify above AED 300, and orders in Pakistan qualify above Rs. 5,000.",
  },
  {
    q: "How long does delivery take?",
    a: "All orders are prepared and dispatched within 1–2 business days. Domestic Pakistan and UAE deliveries typically arrive within 2–4 business days. Global express orders arrive within 4–7 business days depending on destination.",
  },
  {
    q: "What is your return and exchange policy?",
    a: "Unworn, unwashed items with original tags attached and intact packaging may be returned or exchanged within 14 days of receipt. Contact our client care team via email or WhatsApp with your order number to initiate a return.",
  },
  {
    q: "How do I find the right size?",
    a: "Every product page includes a detailed Size Chart (with inches and centimeters toggle) as well as our interactive Calculate My Size advisor based on height, weight, and preferred fit.",
  },
  {
    q: "How can I track my order?",
    a: "Sign in on the Account page to view your order history and current fulfillment status. You can also reach out via the floating WhatsApp chat button for immediate assistance.",
  },
];

export default function FaqsPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-[820px] mx-auto px-6 py-16 md:py-24">
      <div className="text-center mb-14">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2">
          Client Care
        </p>
        <h1 className="font-editorial text-[32px] md:text-[40px] uppercase tracking-[0.09em] text-black">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="border-t border-[#E8E8E1] divide-y divide-[#E8E8E1]">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="font-editorial text-[17px] md:text-[18px] text-black">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-black shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.3}
                />
              </button>
              {isOpen && (
                <p className="pb-6 text-[14px] font-light text-[#444440] leading-relaxed pr-8">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-14 text-center border border-[#E8E8E1] p-8">
        <p className="text-[13.5px] font-light text-[#595955] mb-4">
          Still have a question about an order, garment fit, or delivery?
        </p>
        <Link href="/pages/contact-us" className="btn-outline">
          Contact Client Care
        </Link>
      </div>
    </div>
  );
}
