"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { OrderDTO } from "@/lib/types";
import { useStorefront } from "@/components/StorefrontProvider";

export default function AccountPage() {
  const {
    user,
    setUser,
    refreshCart,
    refreshWishlist,
    wishlistIds,
    showToast,
  } = useStorefront();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [user, loadOrders]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { fullName, email, phone, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
      } else {
        setUser(data.user);
        setPassword("");
        await Promise.all([refreshCart(), refreshWishlist(), loadOrders()]);
        showToast(
          mode === "login"
            ? `Welcome back, ${data.user.fullName}`
            : `Account created for ${data.user.fullName}`
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setOrders([]);
    await Promise.all([refreshCart(), refreshWishlist()]);
    showToast("Signed out");
  };

  if (!user) {
    return (
      <div className="max-w-[460px] mx-auto px-6 py-16 md:py-24">
        <div className="text-center mb-8">
          <h1 className="font-editorial text-[30px] uppercase tracking-[0.09em] text-black">
            {mode === "login" ? "Login" : "Create Account"}
          </h1>
          <p className="text-[13.5px] font-light text-[#595955] mt-2">
            {mode === "login"
              ? "Sign in to access your order history and saved wishlist."
              : "Register for streamlined checkout and order tracking."}
          </p>
        </div>

        <div className="grid grid-cols-2 border border-[#E8E8E1] mb-7">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`py-2.5 text-[11.5px] uppercase tracking-[0.18em] cursor-pointer ${
              mode === "login"
                ? "bg-[#111111] text-white"
                : "bg-white text-black"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`py-2.5 text-[11.5px] uppercase tracking-[0.18em] cursor-pointer ${
              mode === "register"
                ? "bg-[#111111] text-white"
                : "bg-white text-black"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
                Phone (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.16em] text-black mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={mode === "register" ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#E8E8E1] focus:border-black px-3.5 py-2.5 text-[13.5px] focus:outline-none"
            />
          </div>

          {error && <p className="text-[12.5px] text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-solid w-full h-[46px] mt-2"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        {mode === "login" && (
          <div className="mt-8 pt-6 border-t border-[#E8E8E1] text-center text-[12px] font-light text-[#595955]">
            <p>Sample account available for preview:</p>
            <p className="mt-1 text-black tracking-[0.02em]">
              demo@lamaretail.com / Lama2026!
            </p>
          </div>
        )}

        {orders.length > 0 && (
          <div className="mt-10 pt-6 border-t border-[#E8E8E1]">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-3">
              Recent Guest Orders ({orders.length})
            </p>
            <div className="space-y-3">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="border border-[#E8E8E1] p-4 flex items-center justify-between text-[12.5px]"
                >
                  <div>
                    <p className="font-medium text-black">#{o.orderNumber}</p>
                    <p className="text-[#595955] text-[11px] uppercase tracking-[0.12em]">
                      {o.status} · {o.items.length} item(s)
                    </p>
                  </div>
                  <span className="text-black">{o.displayTotal}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-12 md:py-18">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E8E8E1] pb-6 mb-10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#595955] mb-1.5">
            My Account
          </p>
          <h1 className="font-editorial text-[30px] md:text-[34px] uppercase tracking-[0.06em] text-black">
            {user.fullName}
          </h1>
          <p className="text-[13px] font-light text-[#595955] mt-1">
            {user.email}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="btn-outline self-start sm:self-auto"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Order History */}
        <div className="lg:col-span-8">
          <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-5">
            Order History
          </h2>

          {loadingOrders ? (
            <p className="text-[13.5px] font-light text-[#595955]">
              Loading orders...
            </p>
          ) : orders.length === 0 ? (
            <div className="border border-[#E8E8E1] p-8 text-center">
              <p className="text-[14px] font-light text-[#595955] mb-5">
                You have not placed any orders yet.
              </p>
              <Link href="/collections/new" className="btn-solid">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="border border-[#E8E8E1] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8E8E1]">
                    <div>
                      <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-black">
                        Order #{o.orderNumber}
                      </p>
                      <p className="text-[11.5px] font-light text-[#595955] mt-0.5">
                        {new Date(o.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="border border-[#E8E8E1] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-black">
                        {o.status}
                      </span>
                      <span className="text-[14px] font-medium text-black">
                        {o.displayTotal}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {o.items.map((item, i) => (
                      <div
                        key={`${item.sku}-${i}`}
                        className="flex items-center gap-3.5 text-[13px]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-11 aspect-[2/3] object-cover bg-[#F6F6F4]"
                        />
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.handle}`}
                            className="text-black hover:underline underline-offset-4"
                          >
                            {item.title}
                          </Link>
                          <p className="text-[11px] uppercase tracking-[0.12em] text-[#595955]">
                            {item.colorName} / {item.size} × {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Details Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-[#E8E8E1] p-6">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-3">
              Account Details
            </h2>
            <p className="text-[13.5px] text-black">{user.fullName}</p>
            <p className="text-[13px] font-light text-[#595955] mt-1">
              {user.email}
            </p>
            {user.phone && (
              <p className="text-[13px] font-light text-[#595955] mt-1">
                {user.phone}
              </p>
            )}
          </div>

          <div className="border border-[#E8E8E1] p-6">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-2">
              Saved Wishlist
            </h2>
            <p className="text-[13px] font-light text-[#595955] mb-4">
              You have {wishlistIds.length} saved{" "}
              {wishlistIds.length === 1 ? "item" : "items"}.
            </p>
            <Link href="/wishlist" className="btn-outline w-full">
              View Wishlist
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
