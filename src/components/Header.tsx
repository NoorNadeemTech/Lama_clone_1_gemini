"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Pause,
  Play,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { PRIMARY_NAVIGATION, type PrimaryNavItem } from "@/lib/navigation";
import { getRegionConfig } from "@/lib/regions";
import { LamaLogo } from "./LamaLogo";
import { useStorefront } from "./StorefrontProvider";

export function Header() {
  const {
    region,
    openRegionModal,
    cart,
    openCart,
    wishlistIds,
    openSearch,
    user,
  } = useStorefront();

  const regionCfg = getRegionConfig(region);
  const messages = regionCfg.announcementMessages;

  const [msgIdx, setMsgIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeMega, setActiveMega] = useState<PrimaryNavItem["key"] | null>(
    null
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMobileKey, setExpandedMobileKey] = useState<
    PrimaryNavItem["key"] | null
  >("woman");

  useEffect(() => {
    setMsgIdx(0);
  }, [region]);

  useEffect(() => {
    if (isPaused || messages.length <= 1) return;
    const id = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % messages.length);
    }, 5000);
    return () => clearInterval(id);
  }, [isPaused, messages.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMega(null);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentMegaItem = PRIMARY_NAVIGATION.find((n) => n.key === activeMega);

  return (
    <header
      className="sticky top-0 z-50 w-full bg-white"
      onMouseLeave={() => setActiveMega(null)}
    >
      {/* Top Black Announcement Bar (~36px height) */}
      <div className="w-full h-[36px] bg-black text-white px-4 md:px-8 flex items-center justify-between relative">
        <button
          type="button"
          onClick={openRegionModal}
          className="hidden md:inline-flex items-center gap-1 text-[10px] tracking-[0.16em] uppercase text-white/75 hover:text-white transition-colors cursor-pointer"
          aria-label="Change shipping region and currency"
        >
          <span>{regionCfg.shortLabel}</span>
          <ChevronDown className="w-3 h-3" strokeWidth={1.5} />
        </button>

        <p
          role="region"
          aria-live="polite"
          className="mx-auto md:mx-0 md:absolute md:left-1/2 md:-translate-x-1/2 text-[10.5px] md:text-[11px] font-normal uppercase tracking-[0.18em] text-center whitespace-nowrap overflow-hidden text-ellipsis max-w-[calc(100%-48px)] md:max-w-[calc(100%-340px)] pointer-events-none"
        >
          {messages[msgIdx] ?? messages[0]}
        </p>

        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={
            isPaused
              ? "Play announcement slideshow"
              : "Pause announcement slideshow"
          }
          className="w-6 h-6 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          {isPaused ? (
            <Play className="w-3 h-3" strokeWidth={1.5} />
          ) : (
            <Pause className="w-3 h-3" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Main White Header (~86px desktop, 64px mobile) */}
      <div className="w-full h-[64px] lg:h-[86px] bg-white border-b border-transparent transition-colors">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-10 grid grid-cols-3 items-center">
          {/* Left: Mobile Hamburger + Logo / Desktop Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex items-center gap-2 text-black py-1 cursor-pointer"
            >
              <Menu className="w-[21px] h-[21px]" strokeWidth={1.3} />
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em] font-normal">
                MENU
              </span>
            </button>

            <Link
              href="/"
              className="hidden lg:inline-flex items-center focus:outline-none"
              aria-label="LAMA Home"
              onClick={() => setActiveMega(null)}
            >
              <LamaLogo size="md" />
            </Link>
          </div>

          {/* Center: Mobile Logo / Desktop Primary Nav */}
          <div className="flex items-center justify-center">
            <Link
              href="/"
              className="lg:hidden inline-flex items-center"
              aria-label="LAMA Home"
            >
              <LamaLogo size="sm" />
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-9 xl:gap-11"
            >
              {PRIMARY_NAVIGATION.map((item) => {
                const isOpen = activeMega === item.key;
                return (
                  <div
                    key={item.key}
                    onMouseEnter={() => setActiveMega(item.key)}
                    className="relative"
                  >
                    <Link
                      href={item.href}
                      onFocus={() => setActiveMega(item.key)}
                      onClick={() => setActiveMega(null)}
                      aria-expanded={isOpen}
                      className={`inline-block py-2 text-[13.5px] font-normal uppercase tracking-[0.18em] text-black transition-opacity ${
                        isOpen
                          ? "underline underline-offset-[8px] decoration-black"
                          : "hover:opacity-65"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Right: Icon Cluster — Search, Wishlist, Account, Cart */}
          <div className="flex items-center justify-end gap-3.5 sm:gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveMega(null);
                openSearch();
              }}
              aria-label="Search"
              className="p-1 text-black hover:opacity-60 transition-opacity cursor-pointer"
            >
              <Search className="w-[19px] h-[19px]" strokeWidth={1.3} />
            </button>

            <Link
              href="/wishlist"
              onClick={() => setActiveMega(null)}
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative p-1 text-black hover:opacity-60 transition-opacity"
            >
              <Heart className="w-[19px] h-[19px]" strokeWidth={1.3} />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[16px] h-[16px] px-1 bg-black text-white text-[9.5px] font-medium flex items-center justify-center leading-none">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              onClick={() => setActiveMega(null)}
              aria-label={user ? `Account (${user.fullName})` : "Account"}
              className="relative p-1 text-black hover:opacity-60 transition-opacity"
            >
              <User className="w-[19px] h-[19px]" strokeWidth={1.3} />
              {user && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-0.5 w-1.5 h-1.5 bg-black rounded-full"
                />
              )}
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveMega(null);
                openCart();
              }}
              aria-label={`Shopping bag (${cart.itemCount} items)`}
              className="relative p-1 text-black hover:opacity-60 transition-opacity cursor-pointer"
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.3} />
              {cart.itemCount > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[16px] h-[16px] px-1 bg-black text-white text-[9.5px] font-medium flex items-center justify-center leading-none">
                  {cart.itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Mega-Menu */}
      {currentMegaItem && (
        <div
          role="region"
          aria-label={`${currentMegaItem.label} categories`}
          className="hidden lg:block absolute inset-x-0 top-full bg-white border-t border-b border-[#E8E8E1] z-40 animate-slide-down"
        >
          <div className="max-w-[1320px] mx-auto px-10 py-10 grid grid-cols-12 gap-8">
            <div className="col-span-8 grid grid-cols-3 gap-8">
              {currentMegaItem.columns.map((col) => (
                <div key={col.heading}>
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595955] mb-4">
                    {col.heading}
                  </p>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          onClick={() => setActiveMega(null)}
                          className={`text-[13px] uppercase tracking-[0.1em] text-black hover:underline underline-offset-4 ${
                            link.highlight ? "font-medium" : "font-light"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="col-span-4 border-l border-[#E8E8E1] pl-8">
              <Link
                href={currentMegaItem.featuredCard.href}
                onClick={() => setActiveMega(null)}
                className="group block"
              >
                <div className="relative aspect-[4/3] w-full bg-[#F6F6F4] overflow-hidden mb-3">
                  <img
                    src={currentMegaItem.featuredCard.image}
                    alt={currentMegaItem.featuredCard.title}
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                      currentMegaItem.featuredCard.image.includes("hero-shoes")
                        ? "object-bottom"
                        : currentMegaItem.featuredCard.image.includes("hero-bags")
                        ? "object-center"
                        : "object-top"
                    }`}
                  />
                </div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#595955]">
                  {currentMegaItem.featuredCard.eyebrow}
                </p>
                <p className="font-editorial text-[16px] uppercase tracking-[0.08em] text-black mt-0.5 group-hover:underline underline-offset-4">
                  {currentMegaItem.featuredCard.title}
                </p>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer (from left) */}
      {isMobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
          className="fixed inset-0 z-[70] lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-black/45 animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[86%] max-w-[360px] h-full bg-white flex flex-col animate-slide-left overflow-y-auto">
            <div className="flex items-center justify-between px-5 h-[64px] border-b border-[#E8E8E1]">
              <LamaLogo size="sm" />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 text-black cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.3} />
              </button>
            </div>

            <nav className="flex-1 divide-y divide-[#E8E8E1]">
              {PRIMARY_NAVIGATION.map((item) => {
                const isExpanded = expandedMobileKey === item.key;
                return (
                  <div key={item.key}>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMobileKey(isExpanded ? null : item.key)
                      }
                      aria-expanded={isExpanded}
                      className="w-full flex items-center justify-between px-5 py-4 text-[13px] font-medium uppercase tracking-[0.18em] text-black cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-90" : ""
                        }`}
                        strokeWidth={1.35}
                      />
                    </button>
                    {isExpanded && (
                      <div className="px-5 pb-5 space-y-4 bg-[#FAFAF8]">
                        {item.columns.map((col) => (
                          <div key={col.heading} className="pt-2">
                            <p className="text-[10px] uppercase tracking-[0.2em] text-[#595955] mb-2">
                              {col.heading}
                            </p>
                            <ul className="space-y-2">
                              {col.links.map((link) => (
                                <li key={link.label}>
                                  <Link
                                    href={link.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block text-[12.5px] uppercase tracking-[0.1em] text-black py-0.5"
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="p-5 border-t border-[#E8E8E1] space-y-3 text-[12px] uppercase tracking-[0.14em]">
              <Link
                href="/account"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 py-1 text-black"
              >
                <User className="w-4 h-4" strokeWidth={1.3} />
                <span>{user ? user.fullName : "Account / Sign In"}</span>
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 py-1 text-black"
              >
                <Heart className="w-4 h-4" strokeWidth={1.3} />
                <span>Wishlist ({wishlistIds.length})</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openRegionModal();
                }}
                className="w-full mt-2 border border-[#E8E8E1] px-3 py-2.5 text-left text-[11px] uppercase tracking-[0.16em] text-black flex items-center justify-between cursor-pointer"
              >
                <span>Region: {regionCfg.shortLabel}</span>
                <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.4} />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
