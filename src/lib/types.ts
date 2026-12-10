export type RegionCode = "int" | "pk" | "uae";

export interface SubPill {
  label: string;
  href: string;
  tag?: string;
}

export interface ProductVariantDTO {
  id: number;
  productId: number;
  colorName: string;
  colorHex: string;
  size: string;
  sku: string;
  stockQty: number;
  imageUrl: string | null;
}

export interface ProductImageDTO {
  id: number;
  url: string;
  alt: string;
  colorName: string | null;
  sortOrder: number;
}

export interface ColorSwatchDTO {
  name: string;
  hex: string;
  imageUrl: string | null;
}

export interface ProductCardDTO {
  id: number;
  handle: string;
  title: string;
  sku: string;
  priceCents: number;
  compareAtCents: number | null;
  gender: string;
  category: string;
  tags: string[];
  badgeText: string | null;
  isSoldOut: boolean;
  primaryImage: string;
  secondaryImage: string | null;
  colors: ColorSwatchDTO[];
  sizes: string[];
  variants: ProductVariantDTO[];
  images: ProductImageDTO[];
  description: string;
  careInstructions: string;
  fabricDetails: string;
  fitNote: string;
}

export interface HeroSlideDTO {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  imageAlt: string;
  ctaPrimaryLabel?: string;
  ctaPrimaryHref?: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryHref?: string;
  textPosition?: "lower-center" | "center";
}

export interface HomeSectionDTO {
  id: number;
  sectionKey: string;
  slides: HeroSlideDTO[];
  railTitle: string;
  railCollectionHandle: string;
  railViewAllHref: string;
  products: ProductCardDTO[];
}

export interface CollectionDTO {
  id: number;
  handle: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  parentCategory: string;
  heroImage: string | null;
  subPills: SubPill[];
}

export interface CartItemDTO {
  id: number;
  productId: number;
  variantId: number;
  handle: string;
  title: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceCents: number;
  quantity: number;
  stockQty: number;
  imageUrl: string;
}

export interface CartDTO {
  items: CartItemDTO[];
  itemCount: number;
  subtotalCents: number;
}

export interface AuthUserDTO {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  defaultRegion: RegionCode;
}

export interface OrderItemSummary {
  productId: number;
  variantId: number;
  title: string;
  handle: string;
  sku: string;
  colorName: string;
  size: string;
  quantity: number;
  priceCents: number;
  imageUrl: string;
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  email: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  city: string;
  postalCode: string;
  country: string;
  regionCode: RegionCode;
  currencyCode: string;
  subtotalUsdCents: number;
  shippingUsdCents: number;
  totalUsdCents: number;
  displayTotal: string;
  paymentMethod: string;
  status: string;
  items: OrderItemSummary[];
  createdAt: string;
}
