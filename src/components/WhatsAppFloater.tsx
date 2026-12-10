"use client";

import React, { useState } from "react";
import { Send, X } from "lucide-react";

export function WhatsAppFloater() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject: "Live Client Care Inquiry",
          message,
          channel: "whatsapp_chat",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Please check your message details.");
      } else {
        setSent(true);
        setMessage("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Chat with an expert"
          className="mb-3 w-[320px] sm:w-[340px] bg-white border border-[#E8E8E1] shadow-lg animate-slide-down"
        >
          <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] font-medium">
                LAMA Client Care
              </p>
              <p className="text-[11.5px] text-white/75 font-light mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#25D366] inline-block" />
                Chat with an expert
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.4} />
            </button>
          </div>

          <div className="p-5">
            {sent ? (
              <div className="py-4 text-center space-y-3">
                <p className="font-editorial text-[18px] text-black">
                  Message Received
                </p>
                <p className="text-[12.5px] font-light text-[#595955] leading-relaxed">
                  Our styling advisor has received your note and will respond
                  shortly via email or WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="btn-outline w-full text-[11px] py-2.5"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <p className="text-[12.5px] font-light text-[#595955] leading-relaxed">
                  Need sizing advice, fabric details, or order assistance? Leave
                  a message below.
                </p>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3 py-2 text-[12.5px] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3 py-2 text-[12.5px] focus:outline-none"
                />
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full border border-[#E8E8E1] focus:border-black px-3 py-2 text-[12.5px] focus:outline-none resize-none"
                />
                {error && (
                  <p className="text-[11.5px] text-red-700">{error}</p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-solid w-full gap-2 py-2.5"
                >
                  <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{loading ? "Sending..." : "Start Chat"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Black circle + green WhatsApp icon per blueprint */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Chat with an expert on WhatsApp"
        className="group flex items-center gap-2.5 cursor-pointer"
      >
        <span className="hidden sm:inline-block bg-white text-black border border-[#E8E8E1] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none">
          Chat with an expert
        </span>
        <span className="w-[52px] h-[52px] rounded-full bg-[#111111] flex items-center justify-center shadow-md hover:scale-105 transition-transform">
          <svg
            className="w-[26px] h-[26px] text-[#25D366]"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.11c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.95-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2.01.89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.29 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.92-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
          </svg>
        </span>
      </button>
    </div>
  );
}
