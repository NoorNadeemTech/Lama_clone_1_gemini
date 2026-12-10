import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Outfit, Tenor_Sans } from "next/font/google";
import "./globals.css";
import { getActiveIdentity, getRegionFromCookies } from "@/lib/session";
import { getCartForIdentity, getWishlistForIdentity } from "@/lib/catalog";
import { StorefrontProvider } from "@/components/StorefrontProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CountrySelectorModal } from "@/components/CountrySelectorModal";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { QuickViewModal } from "@/components/QuickViewModal";
import { WhatsAppFloater } from "@/components/WhatsAppFloater";
import type { AuthUserDTO, CartDTO, ProductCardDTO, RegionCode } from "@/lib/types";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-outfit",
  display: "swap",
});

const tenorSans = Tenor_Sans({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-tenor",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LAMA — Contemporary Apparel, Shoes & Accessories",
  description:
    "Minimalist high-fashion apparel, handcrafted leather footwear, and structured accessories for woman and man. Global, UAE & Pakistan delivery.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  let region: RegionCode = "int";
  let hasExplicitSelection = false;
  let initialCart: CartDTO = { items: [], itemCount: 0, subtotalCents: 0 };
  let initialWishlistIds: number[] = [];
  let initialWishlistProducts: ProductCardDTO[] = [];
  let initialUser: AuthUserDTO | null = null;

  try {
    const r = await getRegionFromCookies();
    region = r.region;
    hasExplicitSelection = r.hasExplicitSelection;

    const identity = await getActiveIdentity();
    initialUser = identity.user;
    if (!hasExplicitSelection && initialUser) {
      region = initialUser.defaultRegion;
      hasExplicitSelection = true;
    }
    if (identity.sessionKey || identity.userId) {
      const [cartData, wishData] = await Promise.all([
        getCartForIdentity(identity.sessionKey, identity.userId),
        getWishlistForIdentity(identity.sessionKey, identity.userId),
      ]);
      initialCart = cartData;
      initialWishlistIds = wishData.productIds;
      initialWishlistProducts = wishData.products;
    }
  } catch {
    // Graceful fallback before database tables are pushed
  }

  return (
    <html lang="en" className={`${outfit.variable} ${tenorSans.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-black font-sans antialiased">
        <StorefrontProvider
          initialRegion={region}
          initialHasExplicitRegion={hasExplicitSelection}
          initialCart={initialCart}
          initialWishlistIds={initialWishlistIds}
          initialWishlistProducts={initialWishlistProducts}
          initialUser={initialUser}
        >
          <Header />
          <main className="flex-1 w-full">{children}</main>
          <Footer />

          <CountrySelectorModal />
          <CartDrawer />
          <SearchOverlay />
          <QuickViewModal />
          <WhatsAppFloater />
        </StorefrontProvider>
      </body>
    </html>
  );
}
