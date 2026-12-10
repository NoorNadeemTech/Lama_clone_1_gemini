import type { RegionCode } from "./types";

export interface RegionConfig {
  code: RegionCode;
  name: string;
  shortLabel: string;
  domainLabel: string;
  currencyCode: "USD" | "PKR" | "AED";
  symbol: string;
  rateFromUsd: number;
  freeShippingUsdCents: number;
  shippingFeeUsdCents: number;
  announcementMessages: string[];
  copyrightLabel: string;
  defaultCountry: string;
}

export const REGIONS: Record<RegionCode, RegionConfig> = {
  int: {
    code: "int",
    name: "Global",
    shortLabel: "GLOBAL / USD $",
    domainLabel: "int.lamaretail.com",
    currencyCode: "USD",
    symbol: "$",
    rateFromUsd: 1,
    freeShippingUsdCents: 8000, // $80
    shippingFeeUsdCents: 1200, // $12
    announcementMessages: [
      "FREE SHIPPING ON ORDERS ABOVE $80",
      "OUR BIGGEST DROP OF THE YEAR — 300 NEW STYLES ADDED",
      "EXPRESS INTERNATIONAL DELIVERY WORLDWIDE",
    ],
    copyrightLabel: "© 2026 LAMA GLOBAL.",
    defaultCountry: "United States",
  },
  pk: {
    code: "pk",
    name: "Pakistan",
    shortLabel: "PAKISTAN / PKR Rs.",
    domainLabel: "pk.lamaretail.com",
    currencyCode: "PKR",
    symbol: "Rs.",
    rateFromUsd: 278,
    freeShippingUsdCents: 1800, // ~Rs. 5,000
    shippingFeeUsdCents: 150, // ~Rs. 400
    announcementMessages: [
      "FREE SHIPPING ON ORDERS ABOVE RS. 5,000",
      "OUR BIGGEST DROP OF THE YEAR — 300 NEW STYLES ADDED",
      "NATIONWIDE EXPRESS DELIVERY & CASH ON DELIVERY",
    ],
    copyrightLabel: "© 2026 LAMA PAKISTAN.",
    defaultCountry: "Pakistan",
  },
  uae: {
    code: "uae",
    name: "UAE",
    shortLabel: "UAE / AED",
    domainLabel: "uae.lamaretail.com",
    currencyCode: "AED",
    symbol: "AED ",
    rateFromUsd: 3.67,
    freeShippingUsdCents: 8200, // ~AED 300
    shippingFeeUsdCents: 950, // ~AED 35
    announcementMessages: [
      "FREE SHIPPING ON ORDERS ABOVE AED 300",
      "OUR BIGGEST DROP OF THE YEAR — 300 NEW STYLES ADDED",
      "SAME-WEEK DELIVERY ACROSS ALL EMIRATES",
    ],
    copyrightLabel: "© 2026 LAMA UAE.",
    defaultCountry: "United Arab Emirates",
  },
};

export const REGION_LIST: RegionConfig[] = [REGIONS.pk, REGIONS.uae, REGIONS.int];

export function isValidRegion(value: string | undefined | null): value is RegionCode {
  return value === "int" || value === "pk" || value === "uae";
}

export function getRegionConfig(code: RegionCode | string | undefined | null): RegionConfig {
  if (isValidRegion(code)) return REGIONS[code];
  return REGIONS.int;
}

export function formatPrice(usdCents: number, regionCode: RegionCode = "int"): string {
  const cfg = getRegionConfig(regionCode);
  const usd = usdCents / 100;

  if (cfg.code === "pk") {
    const pkr = Math.round((usd * cfg.rateFromUsd) / 50) * 50;
    return `Rs. ${pkr.toLocaleString("en-US")}`;
  }

  if (cfg.code === "uae") {
    const aed = Math.round(usd * cfg.rateFromUsd);
    return `AED ${aed.toLocaleString("en-US")}`;
  }

  const hasCents = usdCents % 100 !== 0;
  return hasCents
    ? `$${usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `$${usd.toLocaleString("en-US")}`;
}

export function getShippingUsdCents(subtotalUsdCents: number, regionCode: RegionCode): number {
  if (subtotalUsdCents <= 0) return 0;
  const cfg = getRegionConfig(regionCode);
  return subtotalUsdCents >= cfg.freeShippingUsdCents ? 0 : cfg.shippingFeeUsdCents;
}
