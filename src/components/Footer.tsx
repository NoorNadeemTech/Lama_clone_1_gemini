"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Mail } from "lucide-react";
import { getRegionConfig } from "@/lib/regions";
import { useStorefront } from "./StorefrontProvider";

export function Footer() {
  const { region, openRegionModal } = useStorefront();
  const cfg = getRegionConfig(region);

  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMsg(null);
    setIsError(false);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), regionCode: region }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIsError(true);
        setStatusMsg(data.error ?? "Please enter a valid email.");
      } else {
        setIsError(false);
        setStatusMsg(data.message ?? "Thank you for subscribing.");
        setEmail("");
      }
    } catch {
      setIsError(true);
      setStatusMsg("Unable to subscribe right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="w-full bg-white border-t border-[#E8E8E1] text-black mt-16 md:mt-24">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-14 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 items-start">
          {/* Left Column: Stacked Utility Links */}
          <div className="md:col-span-3 flex flex-col items-start gap-3">
            <Link
              href="/pages/about-us"
              className="text-[12px] uppercase tracking-[0.18em] text-black hover:opacity-60 transition-opacity"
            >
              ABOUT US
            </Link>
            <Link
              href="/pages/faqs"
              className="text-[12px] uppercase tracking-[0.18em] text-black hover:opacity-60 transition-opacity"
            >
              FAQs
            </Link>
            <Link
              href="/pages/contact-us"
              className="text-[12px] uppercase tracking-[0.18em] text-black hover:opacity-60 transition-opacity"
            >
              CONTACT US
            </Link>
            <Link
              href="/pages/privacy-policy"
              className="text-[12px] uppercase tracking-[0.18em] text-black hover:opacity-60 transition-opacity"
            >
              PRIVACY POLICY
            </Link>
          </div>

          {/* Center Column: Newsletter + Social Icons */}
          <div className="md:col-span-6 flex flex-col items-start md:items-center md:text-center max-w-[440px] md:mx-auto w-full">
            <h3 className="font-sans text-[12.5px] font-medium uppercase tracking-[0.2em] text-black mb-3">
              SIGN UP AND SAVE
            </h3>
            <p className="text-[13.5px] font-light text-[#595955] leading-relaxed mb-5">
              Subscribe to get special offers, early access to seasonal drops,
              and once-in-a-lifetime deals.
            </p>

            <form
              onSubmit={handleSubscribe}
              className="w-full flex items-center border-b border-black pb-2"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent text-[13.5px] font-light text-black placeholder:text-[#777772] focus:outline-none pr-3"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="text-black hover:opacity-60 transition-opacity disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Mail className="w-[18px] h-[18px]" strokeWidth={1.3} />
              </button>
            </form>

            {statusMsg && (
              <p
                role="status"
                className={`mt-2.5 text-[12px] tracking-[0.04em] ${
                  isError ? "text-red-700" : "text-black"
                }`}
              >
                {statusMsg}
              </p>
            )}

            {/* Social Line Icons: Instagram, Facebook, YouTube, TikTok */}
            <div className="flex items-center gap-6 mt-7">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="text-black hover:opacity-60 transition-opacity"
              >
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <rect x="3" y="3" width="18" height="18" rx="4" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="text-black hover:opacity-60 transition-opacity"
              >
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="text-black hover:opacity-60 transition-opacity"
              >
                <svg className="w-[19px] h-[19px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <rect x="2" y="5" width="20" height="14" rx="3" />
                  <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="text-black hover:opacity-60 transition-opacity"
              >
                <svg className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Right Column: Customer Service */}
          <div className="md:col-span-3 flex flex-col items-start md:items-end md:text-right">
            <h3 className="font-sans text-[12.5px] font-medium uppercase tracking-[0.2em] text-black mb-3">
              CUSTOMER SERVICE
            </h3>
            <div className="flex items-center gap-2.5 text-[13px] font-light text-black">
              <Link
                href="/pages/contact-us"
                className="hover:underline underline-offset-4"
              >
                Email
              </Link>
              <span className="text-[#C8C8C0]">|</span>
              <a
                href="https://wa.me/923000000000"
                target="_blank"
                rel="noreferrer"
                className="hover:underline underline-offset-4"
              >
                WhatsApp
              </a>
            </div>
            <p className="text-[12px] font-light text-[#595955] mt-2">
              care@lamaretail.com
            </p>

            <button
              type="button"
              onClick={openRegionModal}
              className="mt-6 inline-flex items-center gap-2 border border-[#E8E8E1] hover:border-black px-3.5 py-2 text-[10.5px] uppercase tracking-[0.16em] text-black transition-colors cursor-pointer"
            >
              <span>{cfg.shortLabel}</span>
              <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.4} />
            </button>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-14 pt-6 border-t border-[#E8E8E1] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-[#595955]">
          <p>{cfg.copyrightLabel}</p>
          <p className="text-[10.5px] tracking-[0.14em]">{cfg.domainLabel}</p>
        </div>
      </div>
    </footer>
  );
}
