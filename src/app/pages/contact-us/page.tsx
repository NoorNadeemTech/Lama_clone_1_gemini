"use client";

import React, { useState } from "react";

export default function ContactUsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [subject, setSubject] = useState("Order & Shipping");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          orderNumber,
          subject,
          message,
          channel: "contact_form",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to submit message.");
      } else {
        setSuccess(data.message);
        setName("");
        setEmail("");
        setOrderNumber("");
        setMessage("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[980px] mx-auto px-6 py-16 md:py-24">
      <div className="text-center mb-14">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2">
          Customer Service
        </p>
        <h1 className="font-editorial text-[32px] md:text-[40px] uppercase tracking-[0.09em] text-black">
          Contact Us
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
        <div className="md:col-span-5 space-y-6 text-[13.5px] font-light text-[#444440]">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-1.5">
              Email Support
            </p>
            <p>care@lamaretail.com</p>
            <p className="text-[#595955] mt-1">
              Response time: Within 24 business hours.
            </p>
          </div>
          <div className="pt-5 border-t border-[#E8E8E1]">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-1.5">
              WhatsApp Styling &amp; Care
            </p>
            <p>Monday – Saturday, 9:00 AM – 8:00 PM</p>
            <a
              href="https://wa.me/923000000000"
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-1.5 text-black underline underline-offset-4"
            >
              Chat on WhatsApp
            </a>
          </div>
          <div className="pt-5 border-t border-[#E8E8E1]">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-1.5">
              Regional Storefronts
            </p>
            <p>Global — int.lamaretail.com</p>
            <p>UAE — uae.lamaretail.com</p>
            <p>Pakistan — pk.lamaretail.com</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
                Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full border border-[#E8E8E1] focus:border-black bg-white px-3.5 py-2.5 text-[13.5px] focus:outline-none"
              >
                <option>Order &amp; Shipping</option>
                <option>Sizing &amp; Styling Advice</option>
                <option>Returns &amp; Exchanges</option>
                <option>Press &amp; Collaborations</option>
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
                Order Number (Optional)
              </label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="LM-2026-XXXX"
                className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
              Message *
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none resize-y"
            />
          </div>

          {error && <p className="text-[13px] text-red-700">{error}</p>}
          {success && (
            <p className="text-[13px] text-black border border-black px-4 py-3 bg-[#FAFAF8]">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-solid min-w-[200px]"
          >
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
