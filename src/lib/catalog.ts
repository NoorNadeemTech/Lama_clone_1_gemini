import { asc, desc, eq, inArray, or, ilike } from "drizzle-orm";
import { db } from "@/db";
import {
  collections,
  collectionProducts,
  heroSections,
  products,
  productImages,
  productVariants,
  cartItems,
  wishlistItems,
  orders,
} from "@/db/schema";
import type {
  CartDTO,
  CartItemDTO,
  CollectionDTO,
  ColorSwatchDTO,
  HeroSlideDTO,
  HomeSectionDTO,
  OrderDTO,
  OrderItemSummary,
  ProductCardDTO,
  ProductImageDTO,
  ProductVariantDTO,
  RegionCode,
  SubPill,
} from "./types";
import { isValidRegion } from "./regions";

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function hydrateProducts(
  productRows: (typeof products.$inferSelect)[]
): Promise<ProductCardDTO[]> {
  if (productRows.length === 0) return [];
  const ids = productRows.map((p) => p.id);

  const [allVariants, allImages] = await Promise.all([
    db
      .select()
      .from(productVariants)
      .where(inArray(productVariants.productId, ids))
      .orderBy(asc(productVariants.sortOrder), asc(productVariants.id)),
    db
      .select()
      .from(productImages)
      .where(inArray(productImages.productId, ids))
      .orderBy(asc(productImages.sortOrder), asc(productImages.id)),
  ]);

  const variantsByProduct = new Map<number, ProductVariantDTO[]>();
  for (const v of allVariants) {
    const list = variantsByProduct.get(v.productId) ?? [];
    list.push({
      id: v.id,
      productId: v.productId,
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size,
      sku: v.sku,
      stockQty: v.stockQty,
      imageUrl: v.imageUrl,
    });
    variantsByProduct.set(v.productId, list);
  }

  const imagesByProduct = new Map<number, ProductImageDTO[]>();
  for (const img of allImages) {
    const list = imagesByProduct.get(img.productId) ?? [];
    list.push({
      id: img.id,
      url: img.url,
      alt: img.alt,
      colorName: img.colorName,
      sortOrder: img.sortOrder,
    });
    imagesByProduct.set(img.productId, list);
  }

  return productRows.map((p) => {
    const vars = variantsByProduct.get(p.id) ?? [];
    const imgs = imagesByProduct.get(p.id) ?? [];

    const colorMap = new Map<string, ColorSwatchDTO>();
    const sizeSet = new Set<string>();
    let totalStock = 0;

    for (const v of vars) {
      if (!colorMap.has(v.colorName)) {
        const matchingImg =
          v.imageUrl ??
          imgs.find((i) => i.colorName === v.colorName)?.url ??
          imgs[0]?.url ??
          null;
        colorMap.set(v.colorName, {
          name: v.colorName,
          hex: v.colorHex,
          imageUrl: matchingImg,
        });
      }
      sizeSet.add(v.size);
      totalStock += v.stockQty;
    }

    const isSoldOut = p.isSoldOut || (vars.length > 0 && totalStock <= 0);
    const primaryImage = imgs[0]?.url ?? "/images/prod-lounge-pants-1.jpg";
    const secondaryImage = imgs[1]?.url ?? null;

    return {
      id: p.id,
      handle: p.handle,
      title: p.title,
      sku: p.sku,
      priceCents: p.priceCents,
      compareAtCents: p.compareAtCents,
      gender: p.gender,
      category: p.category,
      tags: safeParseJson<string[]>(p.tagsJson, []),
      badgeText: isSoldOut ? "Sold Out" : p.badgeText,
      isSoldOut,
      primaryImage,
      secondaryImage,
      colors: Array.from(colorMap.values()),
      sizes: Array.from(sizeSet),
      variants: vars,
      images: imgs,
      description: p.description,
      careInstructions: p.careInstructions,
      fabricDetails: p.fabricDetails,
      fitNote: p.fitNote,
    };
  });
}

export async function getHomeSections(): Promise<HomeSectionDTO[]> {
  const heroes = await db
    .select()
    .from(heroSections)
    .orderBy(asc(heroSections.sortOrder), asc(heroSections.id));

  if (heroes.length === 0) return [];

  const handles = Array.from(new Set(heroes.map((h) => h.linkedCollectionHandle)));
  const colRows = await db
    .select()
    .from(collections)
    .where(inArray(collections.handle, handles));

  const colByHandle = new Map(colRows.map((c) => [c.handle, c]));
  const colIds = colRows.map((c) => c.id);

  const cpRows =
    colIds.length > 0
      ? await db
          .select()
          .from(collectionProducts)
          .where(inArray(collectionProducts.collectionId, colIds))
          .orderBy(asc(collectionProducts.sortOrder), asc(collectionProducts.id))
      : [];

  const productIds = Array.from(new Set(cpRows.map((cp) => cp.productId)));
  const pRows =
    productIds.length > 0
      ? await db.select().from(products).where(inArray(products.id, productIds))
      : [];

  const hydrated = await hydrateProducts(pRows);
  const prodById = new Map(hydrated.map((p) => [p.id, p]));

  return heroes.map((h) => {
    const parsedSlides = safeParseJson<HeroSlideDTO[]>(h.slidesJson, []);
    const slides: HeroSlideDTO[] =
      parsedSlides.length > 0
        ? parsedSlides
        : [
            {
              eyebrow: h.eyebrow ?? undefined,
              title: h.title,
              subtitle: h.subtitle ?? undefined,
              imageUrl: h.imageUrl,
              imageAlt: h.imageAlt,
              ctaPrimaryLabel: h.ctaPrimaryLabel ?? undefined,
              ctaPrimaryHref: h.ctaPrimaryHref ?? undefined,
              ctaSecondaryLabel: h.ctaSecondaryLabel ?? undefined,
              ctaSecondaryHref: h.ctaSecondaryHref ?? undefined,
              textPosition:
                h.textPosition === "lower-center" ? "lower-center" : "center",
            },
          ];

    const col = colByHandle.get(h.linkedCollectionHandle);
    const railProducts: ProductCardDTO[] = [];
    if (col) {
      for (const cp of cpRows) {
        if (cp.collectionId === col.id) {
          const item = prodById.get(cp.productId);
          if (item && railProducts.length < 8) {
            railProducts.push(item);
          }
        }
      }
    }

    return {
      id: h.id,
      sectionKey: h.sectionKey,
      slides,
      railTitle: h.linkedRailTitle,
      railCollectionHandle: h.linkedCollectionHandle,
      railViewAllHref: h.linkedRailViewAllHref,
      products: railProducts,
    };
  });
}

export interface CollectionFilterOptions {
  sort?: string;
  size?: string;
  color?: string;
  availability?: string; // in-stock | sold-out | all
  tag?: string;
  q?: string;
  minPrice?: number; // USD dollars
  maxPrice?: number; // USD dollars
  page?: number;
  limit?: number;
}

export interface CollectionQueryResult {
  collection: CollectionDTO;
  products: ProductCardDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  availableFilters: {
    sizes: string[];
    colors: { name: string; hex: string }[];
    minPriceUsd: number;
    maxPriceUsd: number;
  };
}

export async function getCollectionWithProducts(
  handle: string,
  opts: CollectionFilterOptions = {}
): Promise<CollectionQueryResult | null> {
  const normalizedHandle = handle.toLowerCase();
  const colRows = await db
    .select()
    .from(collections)
    .where(eq(collections.handle, normalizedHandle))
    .limit(1);

  let collection: CollectionDTO;
  let baseProducts: (typeof products.$inferSelect)[] = [];

  if (colRows[0]) {
    const c = colRows[0];
    collection = {
      id: c.id,
      handle: c.handle,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      parentCategory: c.parentCategory,
      heroImage: c.heroImage,
      subPills: safeParseJson<SubPill[]>(c.subPillsJson, []),
    };

    if (normalizedHandle === "all") {
      baseProducts = await db
        .select()
        .from(products)
        .orderBy(asc(products.featuredRank), asc(products.id));
    } else {
      const links = await db
        .select()
        .from(collectionProducts)
        .where(eq(collectionProducts.collectionId, c.id))
        .orderBy(asc(collectionProducts.sortOrder), asc(collectionProducts.id));

      if (links.length > 0) {
        const ids = links.map((l) => l.productId);
        const raw = await db
          .select()
          .from(products)
          .where(inArray(products.id, ids));
        const byId = new Map(raw.map((r) => [r.id, r]));
        baseProducts = ids
          .map((id) => byId.get(id))
          .filter((r): r is typeof products.$inferSelect => Boolean(r));
      }
    }
  } else if (normalizedHandle === "all") {
    collection = {
      id: 0,
      handle: "all",
      title: "ALL PRODUCTS",
      subtitle: "COMPLETE COLLECTION",
      description: "Explore every silhouette across apparel, footwear, and leather goods.",
      parentCategory: "featured",
      heroImage: null,
      subPills: [
        { label: "NEW IN", href: "/collections/new" },
        { label: "NOSTALGIA SERIES", href: "/collections/nostalgia-series" },
        { label: "MATCHING SEPARATES", href: "/collections/matching-separates" },
      ],
    };
    baseProducts = await db
      .select()
      .from(products)
      .orderBy(asc(products.featuredRank), asc(products.id));
  } else {
    return null;
  }

  const allHydrated = await hydrateProducts(baseProducts);

  // Compute facet options across the collection before narrowing
  const facetSizes = new Set<string>();
  const facetColors = new Map<string, string>();
  let minCents = Infinity;
  let maxCents = 0;

  for (const p of allHydrated) {
    for (const s of p.sizes) facetSizes.add(s);
    for (const c of p.colors) {
      if (!facetColors.has(c.name)) facetColors.set(c.name, c.hex);
    }
    if (p.priceCents < minCents) minCents = p.priceCents;
    if (p.priceCents > maxCents) maxCents = p.priceCents;
  }

  // Filter
  let filtered = allHydrated.slice();

  if (opts.size && opts.size.trim()) {
    const wantedSizes = opts.size
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    if (wantedSizes.length > 0) {
      filtered = filtered.filter((p) =>
        p.variants.some(
          (v) => wantedSizes.includes(v.size.toUpperCase()) && v.stockQty > 0
        )
      );
    }
  }

  if (opts.color && opts.color.trim()) {
    const wantedColors = opts.color
      .split(",")
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);
    if (wantedColors.length > 0) {
      filtered = filtered.filter((p) =>
        p.colors.some((c) => wantedColors.includes(c.name.toLowerCase()))
      );
    }
  }

  if (opts.availability === "in-stock") {
    filtered = filtered.filter((p) => !p.isSoldOut);
  } else if (opts.availability === "sold-out") {
    filtered = filtered.filter((p) => p.isSoldOut);
  }

  if (opts.tag && opts.tag.trim()) {
    const tagLower = opts.tag.trim().toLowerCase();
    filtered = filtered.filter((p) =>
      p.tags.some((t) => t.toLowerCase() === tagLower)
    );
  }

  if (opts.q && opts.q.trim()) {
    const query = opts.q.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
    );
  }

  if (typeof opts.minPrice === "number" && !Number.isNaN(opts.minPrice)) {
    const min = Math.round(opts.minPrice * 100);
    filtered = filtered.filter((p) => p.priceCents >= min);
  }

  if (typeof opts.maxPrice === "number" && !Number.isNaN(opts.maxPrice)) {
    const max = Math.round(opts.maxPrice * 100);
    filtered = filtered.filter((p) => p.priceCents <= max);
  }

  // Sort
  const sort = opts.sort ?? "featured";
  if (sort === "price-asc") {
    filtered.sort((a, b) => a.priceCents - b.priceCents);
  } else if (sort === "price-desc") {
    filtered.sort((a, b) => b.priceCents - a.priceCents);
  } else if (sort === "title-asc") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === "title-desc") {
    filtered.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sort === "newest") {
    filtered.sort((a, b) => b.id - a.id);
  }

  const total = filtered.length;
  const limit = Math.min(48, Math.max(1, opts.limit ?? 12));
  const page = Math.max(1, opts.page ?? 1);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const pageItems = filtered.slice(start, start + limit);

  const sizeOrder = [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "36",
    "37",
    "38",
    "39",
    "40",
    "41",
    "42",
    "43",
    "44",
    "ONE SIZE",
  ];
  const sortedSizes = Array.from(facetSizes).sort((a, b) => {
    const ia = sizeOrder.indexOf(a);
    const ib = sizeOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  return {
    collection,
    products: pageItems,
    total,
    page,
    limit,
    totalPages,
    availableFilters: {
      sizes: sortedSizes,
      colors: Array.from(facetColors.entries()).map(([name, hex]) => ({
        name,
        hex,
      })),
      minPriceUsd: Number.isFinite(minCents) ? Math.floor(minCents / 100) : 0,
      maxPriceUsd: maxCents > 0 ? Math.ceil(maxCents / 100) : 300,
    },
  };
}

export async function getProductByHandle(handle: string): Promise<{
  product: ProductCardDTO;
  related: ProductCardDTO[];
} | null> {
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.handle, handle.toLowerCase()))
    .limit(1);

  if (!rows[0]) return null;

  const [product] = await hydrateProducts(rows);

  // Get related products (same category or gender, excluding current)
  const allRows = await db
    .select()
    .from(products)
    .orderBy(asc(products.featuredRank), asc(products.id));

  const candidates = allRows
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const scoreA =
        (a.category === product.category ? 2 : 0) +
        (a.gender === product.gender ? 1 : 0);
      const scoreB =
        (b.category === product.category ? 2 : 0) +
        (b.gender === product.gender ? 1 : 0);
      return scoreB - scoreA || a.featuredRank - b.featuredRank;
    })
    .slice(0, 4);

  const related = await hydrateProducts(candidates);
  return { product, related };
}

export async function searchCatalog(query: string, limit = 16): Promise<{
  products: ProductCardDTO[];
  collections: { handle: string; title: string }[];
}> {
  const q = query.trim();
  if (!q) {
    const top = await db
      .select()
      .from(products)
      .orderBy(asc(products.featuredRank))
      .limit(8);
    return {
      products: await hydrateProducts(top),
      collections: [
        { handle: "woman-apparel-new-in", title: "Woman New In" },
        { handle: "man-jackets-coats", title: "Man Jackets & Coats" },
        { handle: "shoes", title: "Shoes" },
        { handle: "bags", title: "Bags" },
      ],
    };
  }

  const pattern = `%${q}%`;
  const [matchedProducts, matchedCollections] = await Promise.all([
    db
      .select()
      .from(products)
      .where(
        or(
          ilike(products.title, pattern),
          ilike(products.sku, pattern),
          ilike(products.category, pattern),
          ilike(products.description, pattern),
          ilike(products.tagsJson, pattern),
          ilike(products.gender, pattern)
        )
      )
      .orderBy(asc(products.featuredRank))
      .limit(limit),
    db
      .select({ handle: collections.handle, title: collections.title })
      .from(collections)
      .where(or(ilike(collections.title, pattern), ilike(collections.handle, pattern)))
      .orderBy(asc(collections.sortOrder))
      .limit(6),
  ]);

  return {
    products: await hydrateProducts(matchedProducts),
    collections: matchedCollections,
  };
}

export async function getCartForIdentity(
  sessionKey: string | null,
  userId: number | null
): Promise<CartDTO> {
  if (!sessionKey && !userId) {
    return { items: [], itemCount: 0, subtotalCents: 0 };
  }

  const rows = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      variantId: cartItems.variantId,
      quantity: cartItems.quantity,
      handle: products.handle,
      title: products.title,
      priceCents: products.priceCents,
      sku: productVariants.sku,
      colorName: productVariants.colorName,
      colorHex: productVariants.colorHex,
      size: productVariants.size,
      stockQty: productVariants.stockQty,
      variantImage: productVariants.imageUrl,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .innerJoin(productVariants, eq(cartItems.variantId, productVariants.id))
    .where(
      userId
        ? eq(cartItems.userId, userId)
        : eq(cartItems.sessionId, sessionKey!)
    )
    .orderBy(desc(cartItems.createdAt), desc(cartItems.id));

  if (rows.length === 0) {
    return { items: [], itemCount: 0, subtotalCents: 0 };
  }

  const prodIds = Array.from(new Set(rows.map((r) => r.productId)));
  const imgs = await db
    .select()
    .from(productImages)
    .where(inArray(productImages.productId, prodIds))
    .orderBy(asc(productImages.sortOrder));

  const firstImgByProduct = new Map<number, string>();
  for (const img of imgs) {
    if (!firstImgByProduct.has(img.productId)) {
      firstImgByProduct.set(img.productId, img.url);
    }
  }

  const items: CartItemDTO[] = rows.map((r) => ({
    id: r.id,
    productId: r.productId,
    variantId: r.variantId,
    handle: r.handle,
    title: r.title,
    sku: r.sku,
    colorName: r.colorName,
    colorHex: r.colorHex,
    size: r.size,
    priceCents: r.priceCents,
    quantity: r.quantity,
    stockQty: r.stockQty,
    imageUrl:
      r.variantImage ??
      firstImgByProduct.get(r.productId) ??
      "/images/prod-lounge-pants-1.jpg",
  }));

  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotalCents = items.reduce(
    (acc, i) => acc + i.priceCents * i.quantity,
    0
  );

  return { items, itemCount, subtotalCents };
}

export async function getWishlistForIdentity(
  sessionKey: string | null,
  userId: number | null
): Promise<{ productIds: number[]; products: ProductCardDTO[] }> {
  if (!sessionKey && !userId) {
    return { productIds: [], products: [] };
  }

  const rows = await db
    .select({ productId: wishlistItems.productId })
    .from(wishlistItems)
    .where(
      userId
        ? eq(wishlistItems.userId, userId)
        : eq(wishlistItems.sessionId, sessionKey!)
    )
    .orderBy(desc(wishlistItems.createdAt));

  const productIds = Array.from(new Set(rows.map((r) => r.productId)));
  if (productIds.length === 0) {
    return { productIds: [], products: [] };
  }

  const pRows = await db
    .select()
    .from(products)
    .where(inArray(products.id, productIds));

  const byId = new Map(pRows.map((p) => [p.id, p]));
  const ordered = productIds
    .map((id) => byId.get(id))
    .filter((p): p is typeof products.$inferSelect => Boolean(p));

  return {
    productIds,
    products: await hydrateProducts(ordered),
  };
}

export async function getOrdersForIdentity(
  sessionKey: string | null,
  userId: number | null
): Promise<OrderDTO[]> {
  if (!sessionKey && !userId) return [];

  const rows = await db
    .select()
    .from(orders)
    .where(userId ? eq(orders.userId, userId) : eq(orders.sessionId, sessionKey!))
    .orderBy(desc(orders.createdAt));

  return rows.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    email: o.email,
    fullName: o.fullName,
    phone: o.phone,
    addressLine1: o.addressLine1,
    city: o.city,
    postalCode: o.postalCode,
    country: o.country,
    regionCode: (isValidRegion(o.regionCode) ? o.regionCode : "int") as RegionCode,
    currencyCode: o.currencyCode,
    subtotalUsdCents: o.subtotalUsdCents,
    shippingUsdCents: o.shippingUsdCents,
    totalUsdCents: o.totalUsdCents,
    displayTotal: o.displayTotal,
    paymentMethod: o.paymentMethod,
    status: o.status,
    items: safeParseJson<OrderItemSummary[]>(o.itemsJson, []),
    createdAt: o.createdAt.toISOString(),
  }));
}
