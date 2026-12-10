"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import type {
  AuthUserDTO,
  CartDTO,
  ProductCardDTO,
  RegionCode,
} from "@/lib/types";
import { formatPrice, getRegionConfig, isValidRegion } from "@/lib/regions";

const REGION_STORAGE_KEY = "lama_region";
const REGION_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// Survives React component tree remounts within the same page session
let inMemoryRegion: RegionCode | null = null;
let hasPromptedRegionInMemory = false;

function readCookieRegion(): RegionCode | null {
  if (typeof document === "undefined") return null;
  try {
    const parts = document.cookie.split(";");
    for (let i = parts.length - 1; i >= 0; i--) {
      const trimmed = parts[i].trim();
      if (trimmed.startsWith(`${REGION_STORAGE_KEY}=`)) {
        const raw = decodeURIComponent(
          trimmed.slice(REGION_STORAGE_KEY.length + 1)
        );
        if (isValidRegion(raw)) return raw;
      }
    }
  } catch {
    // Ignore cookie read errors in restricted contexts
  }
  return null;
}

function getStoredClientRegion(): RegionCode | null {
  if (inMemoryRegion && isValidRegion(inMemoryRegion)) {
    return inMemoryRegion;
  }
  if (typeof window === "undefined") return null;
  try {
    const fromLocal = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (isValidRegion(fromLocal)) return fromLocal;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  try {
    const fromSession = window.sessionStorage.getItem(REGION_STORAGE_KEY);
    if (isValidRegion(fromSession)) return fromSession;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return readCookieRegion();
}

function persistClientRegion(next: RegionCode): void {
  inMemoryRegion = next;
  hasPromptedRegionInMemory = true;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REGION_STORAGE_KEY, next);
  } catch {
    // Ignore storage write errors in restricted contexts
  }
  try {
    window.sessionStorage.setItem(REGION_STORAGE_KEY, next);
  } catch {
    // Ignore storage write errors in restricted contexts
  }
  try {
    const isHttps = window.location.protocol === "https:";
    const attrs = isHttps
      ? `Path=/; Max-Age=${REGION_COOKIE_MAX_AGE}; SameSite=None; Secure; Partitioned`
      : `Path=/; Max-Age=${REGION_COOKIE_MAX_AGE}; SameSite=Lax`;
    document.cookie = `${REGION_STORAGE_KEY}=${encodeURIComponent(next)}; ${attrs}`;
  } catch {
    // Ignore cookie write errors in restricted contexts
  }
}

function stripRegionQueryParam(): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("region")) {
      url.searchParams.delete("region");
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(window.history.state, "", nextUrl);
    }
  } catch {
    // Ignore history errors in restricted contexts
  }
}

interface StorefrontContextValue {
  region: RegionCode;
  hasExplicitRegion: boolean;
  isRegionModalOpen: boolean;
  openRegionModal: () => void;
  closeRegionModal: (defaultToGlobal?: boolean) => void;
  selectRegion: (next: RegionCode) => Promise<void>;
  formatMoney: (usdCents: number) => string;

  cart: CartDTO;
  isCartOpen: boolean;
  isCartLoading: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    variantId: number,
    quantity?: number,
    openDrawer?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  updateCartQty: (itemId: number, quantity: number) => Promise<void>;
  removeCartItem: (itemId: number) => Promise<void>;
  refreshCart: () => Promise<void>;

  wishlistIds: number[];
  wishlistProducts: ProductCardDTO[];
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<void>;
  refreshWishlist: () => Promise<void>;

  user: AuthUserDTO | null;
  setUser: (u: AuthUserDTO | null) => void;
  refreshUser: () => Promise<void>;

  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  quickViewProduct: ProductCardDTO | null;
  openQuickView: (product: ProductCardDTO) => void;
  closeQuickView: () => void;

  showToast: (message: string) => void;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

interface StorefrontProviderProps {
  initialRegion: RegionCode;
  initialHasExplicitRegion: boolean;
  initialCart: CartDTO;
  initialWishlistIds: number[];
  initialWishlistProducts: ProductCardDTO[];
  initialUser: AuthUserDTO | null;
  children: React.ReactNode;
}

export function StorefrontProvider({
  initialRegion,
  initialHasExplicitRegion,
  initialCart,
  initialWishlistIds,
  initialWishlistProducts,
  initialUser,
  children,
}: StorefrontProviderProps) {
  const pathname = usePathname();

  const [region, setRegion] = useState<RegionCode>(initialRegion);
  const [hasExplicitRegion, setHasExplicitRegion] = useState<boolean>(
    initialHasExplicitRegion
  );
  // Start closed during SSR so returning visitors never see a flash or reopened
  // popup when cookies are restricted (e.g., cross-site preview iframes).
  const [isRegionModalOpen, setIsRegionModalOpen] = useState<boolean>(false);
  const hasInitializedRegionRef = useRef(false);

  const [cart, setCart] = useState<CartDTO>(initialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<number[]>(initialWishlistIds);
  const [wishlistProducts, setWishlistProducts] = useState<ProductCardDTO[]>(
    initialWishlistProducts
  );

  const [user, setUser] = useState<AuthUserDTO | null>(initialUser);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] =
    useState<ProductCardDTO | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Restore saved region from client storage/cookie, or prompt once on first visit to "/"
  useEffect(() => {
    if (hasInitializedRegionRef.current) return;
    hasInitializedRegionRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const paramRegion = params.get("region");

    if (paramRegion === "select") {
      hasPromptedRegionInMemory = true;
      setIsRegionModalOpen(true);
      return;
    }

    if (isValidRegion(paramRegion)) {
      persistClientRegion(paramRegion);
      stripRegionQueryParam();
      setRegion(paramRegion);
      setHasExplicitRegion(true);
      setIsRegionModalOpen(false);
      void fetch("/api/region", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ region: paramRegion }),
      }).catch(() => {});
      return;
    }

    const storedRegion = getStoredClientRegion();
    if (storedRegion) {
      persistClientRegion(storedRegion);
      setRegion(storedRegion);
      setHasExplicitRegion(true);
      setIsRegionModalOpen(false);
      if (!initialHasExplicitRegion || initialRegion !== storedRegion) {
        void fetch("/api/region", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ region: storedRegion }),
        }).catch(() => {});
      }
      return;
    }

    if (initialHasExplicitRegion) {
      persistClientRegion(initialRegion);
      setRegion(initialRegion);
      setHasExplicitRegion(true);
      setIsRegionModalOpen(false);
      return;
    }

    if (pathname === "/" && !hasPromptedRegionInMemory) {
      hasPromptedRegionInMemory = true;
      setIsRegionModalOpen(true);
    }
  }, [initialHasExplicitRegion, initialRegion, pathname]);

  const formatMoney = useCallback(
    (usdCents: number) => formatPrice(usdCents, region),
    [region]
  );

  const selectRegion = useCallback(
    async (next: RegionCode) => {
      persistClientRegion(next);
      stripRegionQueryParam();
      setRegion(next);
      setHasExplicitRegion(true);
      setIsRegionModalOpen(false);
      const cfg = getRegionConfig(next);
      showToast(`Region set to ${cfg.name} (${cfg.currencyCode})`);
      try {
        await fetch("/api/region", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ region: next }),
        });
      } catch {
        // Client-side storage already persisted the selection
      }
    },
    [showToast]
  );

  const openRegionModal = useCallback(() => setIsRegionModalOpen(true), []);

  const closeRegionModal = useCallback(
    (defaultToGlobal = true) => {
      setIsRegionModalOpen(false);
      stripRegionQueryParam();
      if (defaultToGlobal) {
        const chosen: RegionCode = hasExplicitRegion ? region : "int";
        persistClientRegion(chosen);
        if (!hasExplicitRegion) {
          setRegion(chosen);
          setHasExplicitRegion(true);
          void fetch("/api/region", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify({ region: chosen }),
          }).catch(() => {});
        }
      }
    },
    [hasExplicitRegion, region]
  );

  // Close overlays on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCartOpen(false);
        setIsSearchOpen(false);
        setQuickViewProduct(null);
        if (isRegionModalOpen) {
          closeRegionModal(true);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRegionModalOpen, closeRegionModal]);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as CartDTO;
        setCart(data);
      }
    } catch {
      // keep existing state
    }
  }, []);

  const addToCart = useCallback(
    async (variantId: number, quantity = 1, openDrawer = true) => {
      setIsCartLoading(true);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error ?? "Unable to add to bag.");
          return { ok: false, error: data.error };
        }
        setCart(data as CartDTO);
        if (openDrawer) {
          setIsCartOpen(true);
        }
        return { ok: true };
      } catch {
        showToast("Network error. Please try again.");
        return { ok: false, error: "Network error." };
      } finally {
        setIsCartLoading(false);
      }
    },
    [showToast]
  );

  const updateCartQty = useCallback(
    async (itemId: number, quantity: number) => {
      setIsCartLoading(true);
      try {
        const res = await fetch(`/api/cart/${itemId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
        if (res.ok) {
          const data = (await res.json()) as CartDTO;
          setCart(data);
        }
      } finally {
        setIsCartLoading(false);
      }
    },
    []
  );

  const removeCartItem = useCallback(
    async (itemId: number) => {
      setIsCartLoading(true);
      try {
        const res = await fetch(`/api/cart/${itemId}`, {
          method: "DELETE",
        });
        if (res.ok) {
          const data = (await res.json()) as CartDTO;
          setCart(data);
          showToast("Item removed from bag");
        }
      } finally {
        setIsCartLoading(false);
      }
    },
    [showToast]
  );

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          productIds: number[];
          products: ProductCardDTO[];
        };
        setWishlistIds(data.productIds);
        setWishlistProducts(data.products);
      }
    } catch {
      // keep existing
    }
  }, []);

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: number) => {
      const currentlySaved = wishlistIds.includes(productId);
      // Optimistic update
      setWishlistIds((prev) =>
        currentlySaved
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            productIds: number[];
            products: ProductCardDTO[];
            saved: boolean;
          };
          setWishlistIds(data.productIds);
          setWishlistProducts(data.products);
          showToast(
            data.saved ? "Saved to Wishlist" : "Removed from Wishlist"
          );
        } else {
          // revert
          setWishlistIds((prev) =>
            currentlySaved
              ? [...prev, productId]
              : prev.filter((id) => id !== productId)
          );
        }
      } catch {
        setWishlistIds((prev) =>
          currentlySaved
            ? [...prev, productId]
            : prev.filter((id) => id !== productId)
        );
      }
    },
    [wishlistIds, showToast]
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: AuthUserDTO | null };
        setUser(data.user);
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <StorefrontContext.Provider
      value={{
        region,
        hasExplicitRegion,
        isRegionModalOpen,
        openRegionModal,
        closeRegionModal,
        selectRegion,
        formatMoney,
        cart,
        isCartOpen,
        isCartLoading,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateCartQty,
        removeCartItem,
        refreshCart,
        wishlistIds,
        wishlistProducts,
        isWishlisted,
        toggleWishlist,
        refreshWishlist,
        user,
        setUser,
        refreshUser,
        isSearchOpen,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        quickViewProduct,
        openQuickView: (product) => setQuickViewProduct(product),
        closeQuickView: () => setQuickViewProduct(null),
        showToast,
      }}
    >
      {children}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-[80] bg-[#111111] text-white px-5 py-3 text-[11px] uppercase tracking-[0.16em] border border-black animate-fade-in"
        >
          {toastMessage}
        </div>
      )}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront must be used inside StorefrontProvider");
  }
  return ctx;
}
