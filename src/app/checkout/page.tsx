"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { getRegionConfig, getShippingUsdCents } from "@/lib/regions";
import type { OrderDTO } from "@/lib/types";
import { useStorefront } from "@/components/StorefrontProvider";

export default function CheckoutPage() {
  const { cart, region, formatMoney, user, refreshCart } = useStorefront();
  const cfg = getRegionConfig(region);

  const [email, setEmail] = useState(user?.email ?? "");
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState(cfg.defaultCountry);
  const countryEditedRef = useRef(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cod">("card");

  useEffect(() => {
    if (!countryEditedRef.current) {
      setCountry(cfg.defaultCountry);
    }
  }, [cfg.defaultCountry]);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<OrderDTO | null>(null);

  const shippingUsdCents = getShippingUsdCents(cart.subtotalCents, region);
  const totalUsdCents = cart.subtotalCents + shippingUsdCents;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName,
          phone,
          addressLine1,
          city,
          postalCode,
          country,
          paymentMethod,
          regionCode: region,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to complete checkout.");
      } else {
        setPlacedOrder(data.order as OrderDTO);
        await refreshCart();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-16 md:py-24 text-center">
        <div className="w-12 h-12 mx-auto mb-6 border border-black flex items-center justify-center">
          <Check className="w-5 h-5 text-black" strokeWidth={1.5} />
        </div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2">
          Order Confirmed
        </p>
        <h1 className="font-editorial text-[30px] md:text-[36px] uppercase tracking-[0.06em] text-black mb-3">
          Thank You, {placedOrder.fullName}
        </h1>
        <p className="text-[14px] font-light text-[#595955] leading-relaxed mb-8">
          Your order{" "}
          <span className="font-medium text-black">
            #{placedOrder.orderNumber}
          </span>{" "}
          has been confirmed. A summary has been sent to {placedOrder.email}.
        </p>

        <div className="border border-[#E8E8E1] p-6 text-left mb-8 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8E1] pb-3 text-[11.5px] uppercase tracking-[0.16em]">
            <span className="text-[#595955]">Order Summary</span>
            <span className="text-black font-medium">{placedOrder.status}</span>
          </div>

          <div className="divide-y divide-[#E8E8E1]">
            {placedOrder.items.map((item) => (
              <div
                key={`${item.variantId}-${item.sku}`}
                className="py-3 flex items-center justify-between gap-4 text-[13px]"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-12 aspect-[2/3] object-cover bg-[#F6F6F4]"
                  />
                  <div>
                    <p className="text-black">{item.title}</p>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#595955]">
                      {item.colorName} / {item.size} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-light text-black">
                  {formatMoney(item.priceCents * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E8E8E1] pt-3 flex items-center justify-between text-[13px] font-medium uppercase tracking-[0.14em]">
            <span>Total Paid</span>
            <span>{placedOrder.displayTotal}</span>
          </div>

          <div className="border-t border-[#E8E8E1] pt-3 text-[12.5px] font-light text-[#595955]">
            Shipping to: {placedOrder.addressLine1}, {placedOrder.city}
            {placedOrder.postalCode ? ` ${placedOrder.postalCode}` : ""},{" "}
            {placedOrder.country}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn-solid">
            Continue Shopping
          </Link>
          <Link href="/account" className="btn-outline">
            View Order History
          </Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-[640px] mx-auto px-6 py-24 text-center">
        <h1 className="font-editorial text-[28px] uppercase tracking-[0.08em] text-black mb-3">
          Your Shopping Bag Is Empty
        </h1>
        <p className="text-[14px] font-light text-[#595955] mb-8">
          Add pieces from our latest collections to proceed with checkout.
        </p>
        <Link href="/collections/new" className="btn-solid">
          Explore New In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 py-10 md:py-16">
      <div className="mb-10 border-b border-[#E8E8E1] pb-5 flex items-center justify-between">
        <h1 className="font-editorial text-[28px] md:text-[32px] uppercase tracking-[0.08em] text-black">
          Checkout
        </h1>
        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#595955]">
          <Lock className="w-3.5 h-3.5" strokeWidth={1.35} />
          <span>{cfg.name} Store ({cfg.currencyCode})</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Form */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-8">
          <div>
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-4">
              1. Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#595955] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#595955] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#595955] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 212 555 0140"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E8E8E1]">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-4">
              2. Shipping Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#595955] mb-1.5">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Apartment, street, building"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#595955] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#595955] mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal / ZIP"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#595955] mb-1.5">
                  Country / Region *
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => {
                    countryEditedRef.current = true;
                    setCountry(e.target.value);
                  }}
                  className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E8E8E1]">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-4">
              3. Payment Method
            </h2>
            <div className="space-y-3">
              <label
                className={`block border p-4 cursor-pointer ${
                  paymentMethod === "card"
                    ? "border-black bg-[#FAFAF8]"
                    : "border-[#E8E8E1]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "card"}
                    onChange={() => setPaymentMethod("card")}
                    className="accent-black"
                  />
                  <span className="text-[13px] font-medium uppercase tracking-[0.12em]">
                    Credit / Debit Card
                  </span>
                </div>
                {paymentMethod === "card" && (
                  <div className="grid grid-cols-2 gap-3 mt-4 pl-6">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Card number (demo checkout)"
                      className="col-span-2 bg-white border border-[#E8E8E1] focus:border-black px-3 py-2 text-[13px] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM / YY"
                      className="bg-white border border-[#E8E8E1] focus:border-black px-3 py-2 text-[13px] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="CVC"
                      className="bg-white border border-[#E8E8E1] focus:border-black px-3 py-2 text-[13px] focus:outline-none"
                    />
                  </div>
                )}
              </label>

              <label
                className={`flex items-center gap-3 border p-4 cursor-pointer ${
                  paymentMethod === "cod"
                    ? "border-black bg-[#FAFAF8]"
                    : "border-[#E8E8E1]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-black"
                />
                <span className="text-[13px] font-medium uppercase tracking-[0.12em]">
                  Cash on Delivery (COD)
                </span>
              </label>
            </div>
          </div>

          {error && (
            <p className="text-[13px] text-red-700 border border-red-200 bg-red-50 px-4 py-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-solid w-full h-[50px]"
          >
            {submitting
              ? "Processing Order..."
              : `Complete Order — ${formatMoney(totalUsdCents)}`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-[#FAFAF8] border border-[#E8E8E1] p-6 md:p-8 lg:sticky lg:top-[140px]">
          <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-black pb-4 border-b border-[#E8E8E1]">
            Order Summary ({cart.itemCount})
          </h2>

          <div className="divide-y divide-[#E8E8E1] max-h-[380px] overflow-y-auto">
            {cart.items.map((item) => (
              <div key={item.id} className="py-4 flex gap-3.5">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-[62px] aspect-[2/3] object-cover object-top bg-[#F6F6F4] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] text-black leading-snug">
                    {item.title}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#595955] mt-0.5">
                    {item.colorName} / {item.size}
                  </p>
                  <p className="text-[11.5px] text-[#595955] mt-1">
                    Qty: {item.quantity}
                  </p>
                </div>
                <div className="text-[13px] font-light text-black whitespace-nowrap">
                  {formatMoney(item.priceCents * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E8E8E1] pt-4 space-y-2.5 text-[13px]">
            <div className="flex justify-between font-light">
              <span className="text-[#595955]">Subtotal</span>
              <span className="text-black">{formatMoney(cart.subtotalCents)}</span>
            </div>
            <div className="flex justify-between font-light">
              <span className="text-[#595955]">Shipping</span>
              <span className="text-black">
                {shippingUsdCents === 0 ? "FREE" : formatMoney(shippingUsdCents)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E8E8E1] text-[14px] font-medium uppercase tracking-[0.12em]">
              <span>Total</span>
              <span>{formatMoney(totalUsdCents)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
