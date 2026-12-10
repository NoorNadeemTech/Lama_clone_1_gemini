import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-[780px] mx-auto px-6 py-16 md:py-24">
      <div className="text-center mb-14">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2">
          Legal
        </p>
        <h1 className="font-editorial text-[32px] md:text-[40px] uppercase tracking-[0.09em] text-black">
          Privacy Policy
        </h1>
        <p className="text-[12px] font-light text-[#595955] mt-3">
          Last updated: January 2026
        </p>
      </div>

      <div className="space-y-8 text-[14px] font-light text-[#333330] leading-[1.8]">
        <section>
          <h2 className="font-sans text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-2.5">
            1. Information We Collect
          </h2>
          <p>
            When you visit LAMA Retail (lamaretail.com), browse collections,
            save wishlist items, subscribe to our newsletter, or place an order,
            we collect the contact, shipping, and preference information you
            provide—such as your name, email address, phone number, delivery
            address, and preferred shipping region.
          </p>
        </section>

        <section>
          <h2 className="font-sans text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-2.5">
            2. How We Use Your Information
          </h2>
          <p>
            We use collected information solely to process and fulfill orders,
            remember your selected region and currency (Global USD, UAE AED, or
            Pakistan PKR), preserve your shopping bag and wishlist across
            visits, respond to client care inquiries, and share optional
            seasonal drop announcements when you subscribe.
          </p>
        </section>

        <section>
          <h2 className="font-sans text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-2.5">
            3. Cookies &amp; Session Storage
          </h2>
          <p>
            We use essential functional cookies to store your regional storefront
            selection, guest shopping bag, wishlist items, and authenticated
            account session securely.
          </p>
        </section>

        <section>
          <h2 className="font-sans text-[12px] font-medium uppercase tracking-[0.18em] text-black mb-2.5">
            4. Contact &amp; Data Requests
          </h2>
          <p>
            To access, update, or request deletion of your personal records,
            please reach our client care team at care@lamaretail.com.
          </p>
        </section>
      </div>
    </div>
  );
}
