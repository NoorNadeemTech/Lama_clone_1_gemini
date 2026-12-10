import {
  pgTable,
  serial,
  text,
  integer,  
  boolean,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const collections = pgTable("collections", {
  id: serial("id").primaryKey(),
  handle: text("handle").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  description: text("description"),
  parentCategory: text("parent_category").notNull().default("featured"),
  heroImage: text("hero_image"),
  sortOrder: integer("sort_order").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  subPillsJson: text("sub_pills_json").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    handle: text("handle").notNull().unique(),
    title: text("title").notNull(),
    sku: text("sku").notNull().unique(),
    priceCents: integer("price_cents").notNull(),
    compareAtCents: integer("compare_at_cents"),
    description: text("description").notNull(),
    careInstructions: text("care_instructions").notNull(),
    fabricDetails: text("fabric_details").notNull().default(""),
    fitNote: text("fit_note").notNull().default(""),
    gender: text("gender").notNull().default("woman"), // woman | man | unisex
    category: text("category").notNull().default("new-in"),
    tagsJson: text("tags_json").notNull().default("[]"),
    badgeText: text("badge_text"), // e.g., "New", "Sold Out"
    isSoldOut: boolean("is_sold_out").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    featuredRank: integer("featured_rank").notNull().default(100),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("products_gender_idx").on(table.gender),
    index("products_category_idx").on(table.category),
    index("products_featured_rank_idx").on(table.featuredRank),
  ]
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    colorName: text("color_name").notNull(),
    colorHex: text("color_hex").notNull(),
    size: text("size").notNull(),
    sku: text("sku").notNull().unique(),
    stockQty: integer("stock_qty").notNull().default(0),
    imageUrl: text("image_url"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("product_variants_product_id_idx").on(table.productId)]
);

export const productImages = pgTable(
  "product_images",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt").notNull(),
    colorName: text("color_name"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("product_images_product_id_idx").on(table.productId)]
);

export const collectionProducts = pgTable(
  "collection_products",
  {
    id: serial("id").primaryKey(),
    collectionId: integer("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    uniqueIndex("collection_products_unique_idx").on(
      table.collectionId,
      table.productId
    ),
    index("collection_products_collection_idx").on(table.collectionId),
  ]
);

export const heroSections = pgTable("hero_sections", {
  id: serial("id").primaryKey(),
  sectionKey: text("section_key").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  eyebrow: text("eyebrow"),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  imageUrl: text("image_url").notNull(),
  imageAlt: text("image_alt").notNull(),
  slidesJson: text("slides_json").notNull().default("[]"),
  ctaPrimaryLabel: text("cta_primary_label"),
  ctaPrimaryHref: text("cta_primary_href"),
  ctaSecondaryLabel: text("cta_secondary_label"),
  ctaSecondaryHref: text("cta_secondary_href"),
  textPosition: text("text_position").notNull().default("center"), // lower-center | center
  linkedCollectionHandle: text("linked_collection_handle").notNull(),
  linkedRailTitle: text("linked_rail_title").notNull(),
  linkedRailViewAllHref: text("linked_rail_view_all_href").notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  defaultRegion: text("default_region").notNull().default("int"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: serial("id").primaryKey(),
    token: text("token").notNull().unique(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)]
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    userId: integer("user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: integer("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("cart_items_session_idx").on(table.sessionId),
    index("cart_items_user_idx").on(table.userId),
  ]
);

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    userId: integer("user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("wishlist_items_session_idx").on(table.sessionId),
    index("wishlist_items_user_idx").on(table.userId),
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    sessionId: text("session_id").notNull(),
    userId: integer("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    email: text("email").notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    addressLine1: text("address_line1").notNull(),
    city: text("city").notNull(),
    postalCode: text("postal_code").notNull().default(""),
    country: text("country").notNull(),
    regionCode: text("region_code").notNull().default("int"),
    currencyCode: text("currency_code").notNull().default("USD"),
    subtotalUsdCents: integer("subtotal_usd_cents").notNull(),
    shippingUsdCents: integer("shipping_usd_cents").notNull(),
    totalUsdCents: integer("total_usd_cents").notNull(),
    displayTotal: text("display_total").notNull(),
    paymentMethod: text("payment_method").notNull().default("card"),
    status: text("status").notNull().default("CONFIRMED"),
    itemsJson: text("items_json").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("orders_session_idx").on(table.sessionId),
    index("orders_user_idx").on(table.userId),
  ]
);

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  regionCode: text("region_code").notNull().default("int"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull().default("General Inquiry"),
  orderNumber: text("order_number"),
  message: text("message").notNull(),
  channel: text("channel").notNull().default("contact_form"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
