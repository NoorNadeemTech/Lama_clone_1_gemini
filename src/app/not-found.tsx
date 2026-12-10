import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-[600px] mx-auto px-6 py-28 text-center">
      <p className="text-[11px] uppercase tracking-[0.24em] text-[#595955] mb-3">
        404 — Page Not Found
      </p>
      <h1 className="font-editorial text-[32px] md:text-[38px] uppercase tracking-[0.08em] text-black mb-4">
        Page Unavailable
      </h1>
      <p className="text-[14px] font-light text-[#595955] mb-8 leading-relaxed">
        The page you are looking for may have moved or is no longer part of the
        current seasonal collection.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn-solid">
          Return Home
        </Link>
        <Link href="/collections/new" className="btn-outline">
          Shop New In
        </Link>
      </div>
    </div>
  );
}
