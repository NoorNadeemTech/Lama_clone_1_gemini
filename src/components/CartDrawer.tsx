"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { getRegionConfig } from "@/lib/regions";
import { useStorefront } from "./StorefrontProvider";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    isCartLoading,
    closeCart,
    updateCartQty,
    removeCartItem,
    formatMoney,
    region,
  } = useStorefront();

  if (!isCartOpen) return null;

  const cfg = getRegionConfig(region);
  const remaining = Math.max(0, cfg.freeShippingUsdCents - cart.subtotalCents);
  const progressPct = Math.min(
    100,
    Math.round((cart.subtotalCents / cfg.freeShippingUsdCents) * 100)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      className="fixed inset-0 z-[75] flex justify-end"
    >
      <div
        className="fixed inset-0 bg-black/45 animate-fade-in"
        onClick={closeCart}
      />

      <aside className="relative z-10 w-full max-w-[440px] h-full bg-white flex flex-col animate-slide-right border-l border-[#E8E8E1]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 h-[68px] border-b border-[#E8E8E1]">
          <h2 className="font-editorial text-[18px] uppercase tracking-[0.12em] text-black">
            Shopping Bag ({cart.itemCount})
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="p-1.5 text-black hover:opacity-60 transition-opacity cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.3} />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-6 py-3.5 bg-[#FAFAF8] border-b border-[#E8E8E1]">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#111111] mb-2">
            {remaining === 0
              ? "You've unlocked complimentary express shipping"
              : `Add ${formatMoney(remaining)} more for free shipping`}
          </p>
          <div className="w-full h-[2px] bg-[#E8E8E1] overflow-hidden">
            <div
              className="h-full bg-[#111111] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E8E8E1]">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <p className="font-editorial text-[20px] uppercase tracking-[0.08em] text-black mb-2">
                Your bag is empty
              </p>
              <p className="text-[13.5px] font-light text-[#595955] mb-7 max-w-[260px]">
                Explore our latest seasonal arrivals across apparel, shoes, and
                leather goods.
              </p>
              <Link
                href="/collections/new"
                onClick={closeCart}
                className="btn-solid"
              >
                Shop New Arrivals
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.id} className="py-5 flex gap-4">
                <Link
                  href={`/products/${item.handle}`}
                  onClick={closeCart}
                  className="w-[84px] aspect-[2/3] bg-[#F6F6F4] shrink-0 overflow-hidden"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover object-top"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.handle}`}
                        onClick={closeCart}
                        className="text-[13.5px] font-normal text-black hover:underline underline-offset-4 leading-snug"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        disabled={isCartLoading}
                        onClick={() => void removeCartItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#777772] hover:text-black transition-colors p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                      </button>
                    </div>
                    <p className="text-[11.5px] uppercase tracking-[0.12em] text-[#595955] mt-1">
                      {item.colorName} / {item.size}
                    </p>
                    <p className="text-[13px] font-light text-black mt-1.5">
                      {formatMoney(item.priceCents * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center mt-3">
                    <div className="inline-flex items-center border border-[#E8E8E1]">
                      <button
                        type="button"
                        disabled={isCartLoading}
                        onClick={() =>
                          void updateCartQty(item.id, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-black hover:bg-[#F6F6F4] transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" strokeWidth={1.4} />
                      </button>
                      <span className="w-9 text-center text-[12.5px] font-normal text-black">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isCartLoading || item.quantity >= item.stockQty}
                        onClick={() =>
                          void updateCartQty(item.id, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-black hover:bg-[#F6F6F4] disabled:opacity-30 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" strokeWidth={1.4} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E8E8E1] bg-white space-y-4">
            <div className="flex items-center justify-between text-[13px] uppercase tracking-[0.16em]">
              <span className="font-medium text-black">Subtotal</span>
              <span className="font-medium text-black">
                {formatMoney(cart.subtotalCents)}
              </span>
            </div>
            <p className="text-[12px] font-light text-[#595955]">
              Shipping and duties calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-solid w-full"
            >
              Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
