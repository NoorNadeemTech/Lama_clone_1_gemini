import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import {
  collections,
  collectionProducts,
  heroSections,
  orders,
  productImages,
  products,
  productVariants,
  users,
} from "./schema";

const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800`;

interface SeedProduct {
  handle: string;
  title: string;
  sku: string;
  priceCents: number;
  compareAtCents?: number;
  gender: "woman" | "man" | "unisex";
  category: string;
  tags: string[];
  badgeText?: string;
  isSoldOut?: boolean;
  isFeatured?: boolean;
  featuredRank: number;
  description: string;
  careInstructions: string;
  fabricDetails: string;
  fitNote: string;
  collections: string[];
  images: { url: string; alt: string; colorName?: string }[];
  colors: {
    name: string;
    hex: string;
    imageUrl?: string;
    sizes: { size: string; stock: number }[];
  }[];
}

const SEED_PRODUCTS: SeedProduct[] = [
  // ======================== FLAGSHIP & WOMAN NEW IN ========================
  {
    handle: "lounge-pants-waw26bt075-charcoal",
    title: "Lounge Pants",
    sku: "WAW26BT075-CHARCOAL",
    priceCents: 6800,
    gender: "woman",
    category: "bottoms",
    tags: ["new-in", "matching-separates", "spring-summer-26", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 1,
    description:
      "Cut in a fluid wide-leg silhouette, our signature Lounge Pants pair relaxed comfort with architectural tailoring. Crafted from a softly brushed modal-wool jersey, they feature clean double front pleats, deep side-seam pockets, and an elasticated back waistband for effortless drape from morning travel to evening layering.",
    careInstructions:
      "Gentle cold machine wash inside out with like colors, or dry clean. Do not bleach. Reshape while damp and lay flat to dry. Cool iron on reverse if needed.",
    fabricDetails: "62% Viscose Modal, 28% Fine Wool Blend, 10% Polyamide.",
    fitNote: "Relaxed high-rise fit. Model is 5'9\" (175 cm) and wears size S.",
    collections: [
      "all",
      "new",
      "woman",
      "woman-apparel-new-in",
      "woman-bottoms",
      "woman-spring-summer-26",
      "matching-separates",
      "nostalgia-series",
    ],
    images: [
      {
        url: "/images/prod-lounge-pants-1.jpg",
        alt: "Lounge Pants in Charcoal front view",
        colorName: "Charcoal",
      },
      {
        url: "/images/prod-lounge-pants-2.jpg",
        alt: "Lounge Pants in Charcoal side silhouette",
        colorName: "Charcoal",
      },
      {
        url: "/images/prod-lounge-pants-3.jpg",
        alt: "Lounge Pants in Charcoal pleated waist detail",
        colorName: "Charcoal",
      },
      {
        url: "/images/prod-lounge-pants-stone.jpg",
        alt: "Lounge Pants in Warm Stone front view",
        colorName: "Stone",
      },
    ],
    colors: [
      {
        name: "Charcoal",
        hex: "#363638",
        imageUrl: "/images/prod-lounge-pants-1.jpg",
        sizes: [
          { size: "XS", stock: 6 },
          { size: "S", stock: 12 },
          { size: "M", stock: 9 },
          { size: "L", stock: 0 }, // struck through for realistic PDP state
          { size: "XL", stock: 4 },
        ],
      },
      {
        name: "Stone",
        hex: "#D3C8BA",
        imageUrl: "/images/prod-lounge-pants-stone.jpg",
        sizes: [
          { size: "XS", stock: 0 },
          { size: "S", stock: 8 },
          { size: "M", stock: 10 },
          { size: "L", stock: 5 },
          { size: "XL", stock: 3 },
        ],
      },
    ],
  },
  {
    handle: "sculpted-poplin-set-waw26tp014-ivory",
    title: "Sculpted Poplin Co-Ord Top",
    sku: "WAW26TP014-IVORY",
    priceCents: 7400,
    gender: "woman",
    category: "tops-blouses",
    tags: ["new-in", "matching-separates", "spring-summer-26"],
    isFeatured: true,
    featuredRank: 2,
    description:
      "Tailored from crisp organic cotton poplin with concealed front placket and structured shoulder seams. Designed to sit seamlessly over high-waist trousers or matching wide-leg separates.",
    careInstructions:
      "Machine wash cold on delicate cycle. Hang to dry in shade. Steam or warm iron.",
    fabricDetails: "100% Organic Cotton Poplin.",
    fitNote: "True to size with boxy, structured shoulder. Model wears size S.",
    collections: [
      "all",
      "new",
      "woman",
      "woman-apparel-new-in",
      "woman-tops-blouses",
      "woman-spring-summer-26",
      "matching-separates",
    ],
    images: [
      { url: px(39325100), alt: "Sculpted Poplin Co-Ord Top in Ivory", colorName: "Ivory" },
      { url: px(9255738), alt: "Sculpted Poplin Co-Ord styling view", colorName: "Ivory" },
      { url: px(38894197), alt: "Sculpted Poplin Co-Ord Top in Black", colorName: "Black" },
    ],
    colors: [
      {
        name: "Ivory",
        hex: "#F2EFE9",
        imageUrl: px(39325100),
        sizes: [
          { size: "XS", stock: 5 },
          { size: "S", stock: 10 },
          { size: "M", stock: 8 },
          { size: "L", stock: 6 },
          { size: "XL", stock: 0 },
        ],
      },
      {
        name: "Black",
        hex: "#111111",
        imageUrl: px(38894197),
        sizes: [
          { size: "XS", stock: 4 },
          { size: "S", stock: 7 },
          { size: "M", stock: 9 },
          { size: "L", stock: 3 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "bias-cut-silk-slip-dress-waw26dr022-noir",
    title: "Bias-Cut Satin Column Dress",
    sku: "WAW26DR022-NOIR",
    priceCents: 13500,
    gender: "woman",
    category: "dresses-skirts",
    tags: ["new-in", "nostalgia-series"],
    isSoldOut: true,
    isFeatured: true,
    featuredRank: 3,
    description:
      "An elongated floor-skimming column dress cut on the bias from luminous heavyweight satin-silk blend. Finished with a draped open back and minimal French seams.",
    careInstructions: "Dry clean only. Cool steam from reverse side.",
    fabricDetails: "78% Acetate Satin, 22% Mulberry Silk.",
    fitNote: "Fluid bias fit skims the body. Model wears size S.",
    collections: [
      "all",
      "new",
      "woman",
      "woman-apparel-new-in",
      "woman-dresses-skirts",
      "nostalgia-series",
    ],
    images: [
      { url: px(19771938), alt: "Bias-Cut Satin Column Dress front view", colorName: "Black" },
      { url: px(19771939), alt: "Bias-Cut Satin Column Dress back profile", colorName: "Black" },
      { url: px(19771921), alt: "Bias-Cut Satin Column Dress drape detail", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#141414",
        imageUrl: px(19771938),
        sizes: [
          { size: "XS", stock: 0 },
          { size: "S", stock: 0 },
          { size: "M", stock: 0 },
          { size: "L", stock: 0 },
          { size: "XL", stock: 0 },
        ],
      },
    ],
  },
  {
    handle: "fine-rib-turtleneck-waw26tp031-black",
    title: "Fine-Rib Mockneck Top",
    sku: "WAW26TP031-BLACK",
    priceCents: 5800,
    gender: "woman",
    category: "tops-blouses",
    tags: ["new-in", "matching-separates", "spring-summer-26"],
    isFeatured: true,
    featuredRank: 4,
    description:
      "A refined foundation piece knitted from breathable combed cotton-viscose. Features elongated cuffs and a sleek mock neckline made to layer effortlessly under structured outerwear.",
    careInstructions: "Machine wash cold in garment bag. Dry flat.",
    fabricDetails: "70% Combed Viscose, 25% Cotton, 5% Elastane.",
    fitNote: "Close, tailored silhouette. Take your normal size.",
    collections: [
      "all",
      "new",
      "woman",
      "woman-apparel-new-in",
      "woman-tops-blouses",
      "woman-spring-summer-26",
      "matching-separates",
    ],
    images: [
      { url: px(34805908), alt: "Fine-Rib Mockneck Top in Black", colorName: "Black" },
      { url: px(34977332), alt: "Fine-Rib Mockneck Top portrait angle", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#0D0D0D",
        imageUrl: px(34805908),
        sizes: [
          { size: "XS", stock: 9 },
          { size: "S", stock: 14 },
          { size: "M", stock: 11 },
          { size: "L", stock: 6 },
          { size: "XL", stock: 4 },
        ],
      },
    ],
  },
  {
    handle: "draped-linen-midi-dress-wss26dr019-sand",
    title: "Draped Linen Midi Dress",
    sku: "WSS26DR019-SAND",
    priceCents: 11800,
    gender: "woman",
    category: "dresses-skirts",
    tags: ["new-in", "spring-summer-26", "nostalgia-series"],
    featuredRank: 5,
    description:
      "Minimalist sun-washed linen midi dress with soft gathering at the neckline and subtle side vents for airy movement.",
    careInstructions: "Hand wash cold or dry clean. Steam while slightly damp.",
    fabricDetails: "100% European Flax Linen.",
    fitNote: "Relaxed midi length. Model wears size S.",
    collections: [
      "all",
      "new",
      "woman",
      "woman-apparel-new-in",
      "woman-dresses-skirts",
      "woman-spring-summer-26",
      "nostalgia-series",
    ],
    images: [
      { url: px(4235408), alt: "Draped Linen Midi Dress in Sand", colorName: "Sand" },
      { url: px(39325100), alt: "Draped Linen Midi Dress detail", colorName: "Ivory" },
    ],
    colors: [
      {
        name: "Sand",
        hex: "#CBB89D",
        imageUrl: px(4235408),
        sizes: [
          { size: "XS", stock: 5 },
          { size: "S", stock: 8 },
          { size: "M", stock: 7 },
          { size: "L", stock: 4 },
          { size: "XL", stock: 0 },
        ],
      },
      {
        name: "Ivory",
        hex: "#EFECE6",
        imageUrl: px(39325100),
        sizes: [
          { size: "XS", stock: 3 },
          { size: "S", stock: 6 },
          { size: "M", stock: 5 },
          { size: "L", stock: 2 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "sheer-organza-blouse-wss26tp045-ecru",
    title: "Sheer Voile Relaxed Blouse",
    sku: "WSS26TP045-ECRU",
    priceCents: 6400,
    gender: "woman",
    category: "tops-blouses",
    tags: ["new-in", "spring-summer-26"],
    featuredRank: 6,
    description:
      "Lightweight cotton-silk voile blouse cut in an easy silhouette with subtle dropped shoulders and pearlescent tonal buttons.",
    careInstructions: "Hand wash cold separately. Line dry in shade.",
    fabricDetails: "75% Cotton Voile, 25% Silk.",
    fitNote: "Slightly oversized fit. Size down for a closer look.",
    collections: [
      "all",
      "woman",
      "woman-apparel-new-in",
      "woman-tops-blouses",
      "woman-spring-summer-26",
    ],
    images: [
      { url: px(22223037), alt: "Sheer Voile Relaxed Blouse in Ecru", colorName: "Ecru" },
      { url: px(34598592), alt: "Sheer Voile Relaxed Blouse studio view", colorName: "Ecru" },
    ],
    colors: [
      {
        name: "Ecru",
        hex: "#EDE7DC",
        imageUrl: px(22223037),
        sizes: [
          { size: "XS", stock: 6 },
          { size: "S", stock: 11 },
          { size: "M", stock: 8 },
          { size: "L", stock: 5 },
          { size: "XL", stock: 3 },
        ],
      },
    ],
  },
  {
    handle: "supple-leather-midi-skirt-waw26sk011-black",
    title: "Structured Leather Column Skirt",
    sku: "WAW26SK011-BLACK",
    priceCents: 14900,
    gender: "woman",
    category: "dresses-skirts",
    tags: ["new-in", "nostalgia-series", "matching-separates"],
    featuredRank: 7,
    description:
      "Architectural high-waisted skirt cut from matte faux-calfskin with concealed center-back zipper and clean walking slit.",
    careInstructions: "Wipe clean with a soft damp cloth or specialist leather care.",
    fabricDetails: "100% Matte Polyurethane Coating on Recycled Viscose Backing.",
    fitNote: "True to size, fitted at natural waist.",
    collections: [
      "all",
      "woman",
      "woman-apparel-new-in",
      "woman-dresses-skirts",
      "woman-bottoms",
      "nostalgia-series",
      "matching-separates",
    ],
    images: [
      { url: px(41120742), alt: "Structured Leather Column Skirt in Black", colorName: "Black" },
      { url: px(41120739), alt: "Structured Leather Column Skirt seated view", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#121212",
        imageUrl: px(41120742),
        sizes: [
          { size: "XS", stock: 4 },
          { size: "S", stock: 7 },
          { size: "M", stock: 0 },
          { size: "L", stock: 5 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "relaxed-studio-denim-waw26bt092-indigo",
    title: "Straight-Leg Raw Studio Denim",
    sku: "WAW26BT092-INDIGO",
    priceCents: 8400,
    gender: "woman",
    category: "bottoms",
    tags: ["new-in", "spring-summer-26"],
    featuredRank: 8,
    description:
      "Mid-rise non-stretch straight-leg denim washed to a clean vintage slate finish with tonal stitching and minimal silver hardware.",
    careInstructions: "Machine wash cold inside out. Avoid tumble drying.",
    fabricDetails: "100% Heavyweight 13oz Cotton Denim.",
    fitNote: "True to size; relaxes slightly with wear.",
    collections: [
      "all",
      "woman",
      "woman-apparel-new-in",
      "woman-bottoms",
      "woman-spring-summer-26",
    ],
    images: [
      { url: px(27786097), alt: "Straight-Leg Raw Studio Denim", colorName: "Slate" },
      { url: px(34598592), alt: "Straight-Leg Raw Studio Denim styling", colorName: "Slate" },
    ],
    colors: [
      {
        name: "Slate",
        hex: "#525C68",
        imageUrl: px(27786097),
        sizes: [
          { size: "XS", stock: 7 },
          { size: "S", stock: 10 },
          { size: "M", stock: 9 },
          { size: "L", stock: 6 },
          { size: "XL", stock: 3 },
        ],
      },
    ],
  },

  // ======================== SHOES / WEARING NOW ========================
  {
    handle: "burnished-penny-loafers-wsh26lf004-espresso",
    title: "Burnished Penny Loafers",
    sku: "WSH26LF004-ESPRESSO",
    priceCents: 11500,
    gender: "woman",
    category: "shoes",
    tags: ["wearing-now", "new-in", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 10,
    description:
      "Hand-finished full-grain leather penny loafers with an almond toe, supple leather lining, and subtly stacked low block heel built for everyday polish.",
    careInstructions:
      "Buff with a soft dry cloth and condition periodically with neutral leather balm.",
    fabricDetails: "100% Genuine Calfskin Upper & Lining; Stitched Leather-Rubber Outsole.",
    fitNote: "True to EU sizing. Half sizes should take the next size up.",
    collections: ["all", "shoes", "woman-shoes", "wearing-now", "woman"],
    images: [
      { url: px(19335787), alt: "Burnished Penny Loafers in Espresso", colorName: "Espresso" },
      { url: px(18054235), alt: "Burnished Penny Loafers worn view", colorName: "Espresso" },
      { url: px(27127386), alt: "Burnished Penny Loafers in Black", colorName: "Black" },
    ],
    colors: [
      {
        name: "Espresso",
        hex: "#4B3325",
        imageUrl: px(19335787),
        sizes: [
          { size: "36", stock: 4 },
          { size: "37", stock: 8 },
          { size: "38", stock: 10 },
          { size: "39", stock: 6 },
          { size: "40", stock: 0 },
          { size: "41", stock: 3 },
        ],
      },
      {
        name: "Black",
        hex: "#111111",
        imageUrl: px(27127386),
        sizes: [
          { size: "36", stock: 5 },
          { size: "37", stock: 7 },
          { size: "38", stock: 9 },
          { size: "39", stock: 4 },
          { size: "40", stock: 5 },
          { size: "41", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "square-toe-ankle-boots-wsh26bt012-black",
    title: "Square-Toe Leather Ankle Boots",
    sku: "WSH26BT012-BLACK",
    priceCents: 14800,
    gender: "woman",
    category: "shoes",
    tags: ["wearing-now", "new-in"],
    isFeatured: true,
    featuredRank: 11,
    description:
      "Minimalist ankle boot crafted from smooth matte calf leather with an interior tonal zip, sculpted 55mm heel, and clean square toe box.",
    careInstructions: "Wipe with damp cloth after wear. Store in provided dust bag.",
    fabricDetails: "100% Smooth Leather Upper; Cushioned Leather Insole.",
    fitNote: "Standard EU fit. Designed to fit closely around the ankle.",
    collections: ["all", "shoes", "woman-shoes", "wearing-now", "woman"],
    images: [
      { url: px(6862124), alt: "Square-Toe Leather Ankle Boots in Black", colorName: "Black" },
      { url: px(35006805), alt: "Square-Toe Leather Ankle Boots detail", colorName: "Black" },
      { url: px(14210970), alt: "Square-Toe Leather Ankle Boots in Cognac", colorName: "Cognac" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#111111",
        imageUrl: px(6862124),
        sizes: [
          { size: "36", stock: 3 },
          { size: "37", stock: 6 },
          { size: "38", stock: 8 },
          { size: "39", stock: 5 },
          { size: "40", stock: 4 },
        ],
      },
      {
        name: "Cognac",
        hex: "#7C4D2B",
        imageUrl: px(14210970),
        sizes: [
          { size: "36", stock: 0 },
          { size: "37", stock: 4 },
          { size: "38", stock: 6 },
          { size: "39", stock: 3 },
          { size: "40", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "metallic-pointed-pumps-wsh26pm019-silver",
    title: "Pointed Low-Heel Pumps",
    sku: "WSH26PM019-SILVER",
    priceCents: 10900,
    gender: "woman",
    category: "shoes",
    tags: ["wearing-now", "spring-summer-26"],
    isFeatured: true,
    featuredRank: 12,
    description:
      "Sleek metallic-finish leather pumps featuring an elongated pointed silhouette and low architectural kitten heel designed for day-to-evening dressing.",
    careInstructions: "Clean gently with a dry microfiber cloth. Avoid abrasive surfaces.",
    fabricDetails: "100% Foil-Finished Kidskin Leather; Leather Lining.",
    fitNote: "Runs slightly narrow at toe; size up if between sizes.",
    collections: ["all", "shoes", "woman-shoes", "wearing-now", "woman"],
    images: [
      { url: px(27127396), alt: "Pointed Low-Heel Pumps in Silver", colorName: "Silver" },
      { url: px(27127386), alt: "Pointed Low-Heel Pumps in Black", colorName: "Black" },
    ],
    colors: [
      {
        name: "Silver",
        hex: "#C5C7C9",
        imageUrl: px(27127396),
        sizes: [
          { size: "36", stock: 5 },
          { size: "37", stock: 7 },
          { size: "38", stock: 0 },
          { size: "39", stock: 6 },
          { size: "40", stock: 3 },
        ],
      },
      {
        name: "Black",
        hex: "#151515",
        imageUrl: px(27127386),
        sizes: [
          { size: "36", stock: 4 },
          { size: "37", stock: 8 },
          { size: "38", stock: 8 },
          { size: "39", stock: 5 },
          { size: "40", stock: 4 },
        ],
      },
    ],
  },
  {
    handle: "lug-sole-chelsea-boot-msh26bt007-black",
    title: "Minimal Chelsea Leather Boots",
    sku: "MSH26BT007-BLACK",
    priceCents: 16200,
    gender: "man",
    category: "shoes",
    tags: ["wearing-now", "new-in"],
    isFeatured: true,
    featuredRank: 13,
    description:
      "Constructed with a sleek round toe, subtle tonal welt, and supple full-grain black leather upper, balancing rugged durability with refined tailoring.",
    careInstructions: "Brush clean and apply black or neutral leather cream.",
    fabricDetails: "100% Full-Grain Cowhide Leather; Lightweight Rubber Tread Sole.",
    fitNote: "True to EU sizing.",
    collections: ["all", "shoes", "man-shoes", "wearing-now", "man"],
    images: [
      { url: px(12586098), alt: "Minimal Chelsea Leather Boots in Black", colorName: "Black" },
      { url: px(18031041), alt: "Minimal Leather Shoes styling view", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#111111",
        imageUrl: px(12586098),
        sizes: [
          { size: "40", stock: 5 },
          { size: "41", stock: 8 },
          { size: "42", stock: 10 },
          { size: "43", stock: 7 },
          { size: "44", stock: 0 },
        ],
      },
    ],
  },
  {
    handle: "classic-dress-loafers-msh26lf015-espresso",
    title: "Hand-Stitched Dress Loafers",
    sku: "MSH26LF015-ESPRESSO",
    priceCents: 13800,
    gender: "man",
    category: "shoes",
    tags: ["wearing-now"],
    featuredRank: 14,
    description:
      "Supple slip-on dress loafers cut from rich espresso leather with an unlined heel counter for effortless all-day comfort.",
    careInstructions: "Use cedar shoe trees when storing. Polish with soft cloth.",
    fabricDetails: "100% Genuine Calf Leather.",
    fitNote: "True to EU sizing.",
    collections: ["all", "shoes", "man-shoes", "wearing-now", "man"],
    images: [
      { url: px(18031041), alt: "Hand-Stitched Dress Loafers", colorName: "Espresso" },
      { url: px(18054235), alt: "Hand-Stitched Dress Loafers detail", colorName: "Espresso" },
    ],
    colors: [
      {
        name: "Espresso",
        hex: "#3F2B1E",
        imageUrl: px(18031041),
        sizes: [
          { size: "40", stock: 4 },
          { size: "41", stock: 6 },
          { size: "42", stock: 9 },
          { size: "43", stock: 5 },
          { size: "44", stock: 3 },
        ],
      },
    ],
  },

  // ======================== JACKETS & COATS ========================
  {
    handle: "belted-wool-overcoat-waw26jk009-camel",
    title: "Belted Wool-Blend Overcoat",
    sku: "WAW26JK009-CAMEL",
    priceCents: 18900,
    gender: "woman",
    category: "jackets-coats",
    tags: ["new-in", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 20,
    description:
      "Double-faced brushed wool-blend overcoat tailored with generous notch lapels, dropped shoulders, and deep welt pockets for effortless cold-weather layering.",
    careInstructions: "Professional dry clean only. Air out on wide wooden hanger.",
    fabricDetails: "70% Virgin Wool, 20% Recycled Polyester, 10% Cashmere.",
    fitNote: "Relaxed oversized drape designed to fit over heavy knitwear.",
    collections: [
      "all",
      "jackets-coats",
      "woman-jackets-coats",
      "woman",
      "woman-apparel-new-in",
      "nostalgia-series",
    ],
    images: [
      { url: px(7762479), alt: "Belted Wool-Blend Overcoat in Camel", colorName: "Camel" },
      { url: px(6702737), alt: "Belted Wool-Blend Overcoat in Ivory", colorName: "Ivory" },
    ],
    colors: [
      {
        name: "Camel",
        hex: "#B59A7B",
        imageUrl: px(7762479),
        sizes: [
          { size: "XS", stock: 4 },
          { size: "S", stock: 8 },
          { size: "M", stock: 6 },
          { size: "L", stock: 3 },
          { size: "XL", stock: 0 },
        ],
      },
      {
        name: "Ivory",
        hex: "#EDEAE4",
        imageUrl: px(6702737),
        sizes: [
          { size: "XS", stock: 2 },
          { size: "S", stock: 5 },
          { size: "M", stock: 7 },
          { size: "L", stock: 4 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "single-breasted-tailored-blazer-waw26jk018-black",
    title: "Single-Breasted Wool Blazer",
    sku: "WAW26JK018-BLACK",
    priceCents: 14500,
    gender: "woman",
    category: "jackets-coats",
    tags: ["new-in", "matching-separates", "spring-summer-26"],
    isFeatured: true,
    featuredRank: 21,
    description:
      "Sharply cut single-breasted blazer crafted in matte suiting twill. Features structured padded shoulders, horn-effect button closure, and full silky lining.",
    careInstructions: "Dry clean only. Steam lightly between wears.",
    fabricDetails: "65% Recycled Polyester, 31% Viscose, 4% Elastane.",
    fitNote: "Slightly elongated tailored cut. Model wears size S.",
    collections: [
      "all",
      "jackets-coats",
      "woman-jackets-coats",
      "woman",
      "matching-separates",
      "woman-spring-summer-26",
    ],
    images: [
      { url: px(6702719), alt: "Single-Breasted Wool Blazer in Black", colorName: "Black" },
      { url: px(6702720), alt: "Single-Breasted Wool Blazer seated view", colorName: "Black" },
      { url: px(8958834), alt: "Single-Breasted Wool Blazer front lapel", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#141414",
        imageUrl: px(6702719),
        sizes: [
          { size: "XS", stock: 6 },
          { size: "S", stock: 10 },
          { size: "M", stock: 9 },
          { size: "L", stock: 5 },
          { size: "XL", stock: 3 },
        ],
      },
    ],
  },
  {
    handle: "structured-mac-overcoat-maw26jk041-stone",
    title: "Structured Wool-Blend Coat",
    sku: "MAW26JK041-STONE",
    priceCents: 17900,
    gender: "man",
    category: "jackets-coats",
    tags: ["new-in", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 22,
    description:
      "Menswear-tailored overcoat in warm stone melton wool. Engineered with a clean minimalist placket, interior passport pockets, and architectural straight hem.",
    careInstructions: "Dry clean only.",
    fabricDetails: "68% Wool, 27% Polyamide, 5% Other Fibers.",
    fitNote: "Relaxed modern fit. Model is 6'1\" (185 cm) and wears size M.",
    collections: [
      "all",
      "new",
      "jackets-coats",
      "man-jackets-coats",
      "man",
      "man-apparel-new-in",
      "nostalgia-series",
    ],
    images: [
      { url: px(17842463), alt: "Structured Wool-Blend Coat in Stone", colorName: "Stone" },
      { url: px(18625215), alt: "Structured Wool-Blend Coat in Ivory", colorName: "Ivory" },
    ],
    colors: [
      {
        name: "Stone",
        hex: "#C9BDA9",
        imageUrl: px(17842463),
        sizes: [
          { size: "XS", stock: 2 },
          { size: "S", stock: 7 },
          { size: "M", stock: 11 },
          { size: "L", stock: 8 },
          { size: "XL", stock: 4 },
        ],
      },
      {
        name: "Ivory",
        hex: "#F1EEE8",
        imageUrl: px(18625215),
        sizes: [
          { size: "XS", stock: 0 },
          { size: "S", stock: 4 },
          { size: "M", stock: 6 },
          { size: "L", stock: 5 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "minimal-trench-coat-waw26jk052-obsidian",
    title: "Coated Longline Trench Coat",
    sku: "WAW26JK052-OBSIDIAN",
    priceCents: 19500,
    gender: "woman",
    category: "jackets-coats",
    tags: ["new-in", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 23,
    description:
      "Statement longline trench crafted with a subtle satin-matte finish, storm flap detail, and belted waist tie. Crisp silhouette built for transitional dressing.",
    careInstructions: "Specialist dry clean or wipe clean with soft damp cloth.",
    fabricDetails: "100% Coated Cotton-Twill Blend; Viscose Lining.",
    fitNote: "Longline silhouette. True to size.",
    collections: [
      "all",
      "jackets-coats",
      "woman-jackets-coats",
      "woman",
      "nostalgia-series",
    ],
    images: [
      { url: px(8441405), alt: "Coated Longline Trench Coat in Black", colorName: "Black" },
      { url: px(33401717), alt: "Coated Longline Trench Coat styling", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#101010",
        imageUrl: px(8441405),
        sizes: [
          { size: "XS", stock: 3 },
          { size: "S", stock: 6 },
          { size: "M", stock: 5 },
          { size: "L", stock: 0 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "oversized-studio-blazer-waw26jk064-sand",
    title: "Relaxed Linen-Wool Blazer",
    sku: "WAW26JK064-SAND",
    priceCents: 13800,
    gender: "woman",
    category: "jackets-coats",
    tags: ["spring-summer-26", "matching-separates"],
    featuredRank: 24,
    description:
      "Unstructured breathable blazer blending crisp linen with soft virgin wool in a warm sand tone.",
    careInstructions: "Dry clean recommended.",
    fabricDetails: "55% Linen, 45% Virgin Wool.",
    fitNote: "Relaxed fit with softly rounded shoulder.",
    collections: [
      "all",
      "jackets-coats",
      "woman-jackets-coats",
      "woman",
      "woman-spring-summer-26",
      "matching-separates",
    ],
    images: [
      { url: px(16564570), alt: "Relaxed Linen-Wool Blazer in Sand", colorName: "Sand" },
      { url: px(30479352), alt: "Relaxed Linen-Wool Blazer in Black", colorName: "Black" },
    ],
    colors: [
      {
        name: "Sand",
        hex: "#C5B299",
        imageUrl: px(16564570),
        sizes: [
          { size: "XS", stock: 4 },
          { size: "S", stock: 9 },
          { size: "M", stock: 7 },
          { size: "L", stock: 5 },
          { size: "XL", stock: 3 },
        ],
      },
      {
        name: "Black",
        hex: "#161616",
        imageUrl: px(30479352),
        sizes: [
          { size: "XS", stock: 3 },
          { size: "S", stock: 6 },
          { size: "M", stock: 8 },
          { size: "L", stock: 4 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },

  // ======================== MAN APPAREL ========================
  {
    handle: "tailored-double-blazer-maw26jk028-black",
    title: "Unstructured Tailored Blazer",
    sku: "MAW26JK028-BLACK",
    priceCents: 15800,
    gender: "man",
    category: "jackets-coats",
    tags: ["new-in", "spring-summer-26", "matching-separates"],
    featuredRank: 25,
    description:
      "Half-lined modern blazer in crisp tropical wool blend. Features narrow notch lapels, patch pockets, and natural movement suited for both day and evening.",
    careInstructions: "Dry clean only.",
    fabricDetails: "60% Fine Wool, 40% Polyester Twill.",
    fitNote: "Modern relaxed fit. Model wears size M.",
    collections: [
      "all",
      "man",
      "man-apparel-new-in",
      "man-jackets-coats",
      "jackets-coats",
      "man-spring-summer-26",
      "matching-separates",
    ],
    images: [
      { url: px(36700226), alt: "Unstructured Tailored Blazer in Black", colorName: "Black" },
      { url: px(12838392), alt: "Unstructured Tailored Blazer layered", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#121212",
        imageUrl: px(36700226),
        sizes: [
          { size: "XS", stock: 3 },
          { size: "S", stock: 8 },
          { size: "M", stock: 12 },
          { size: "L", stock: 9 },
          { size: "XL", stock: 5 },
        ],
      },
    ],
  },
  {
    handle: "scarf-collar-overcoat-maw26jk033-charcoal",
    title: "Brushed Wool Scarf Overcoat",
    sku: "MAW26JK033-CHARCOAL",
    priceCents: 19800,
    gender: "man",
    category: "jackets-coats",
    tags: ["new-in", "nostalgia-series"],
    featuredRank: 26,
    description:
      "Full-length menswear overcoat finished in soft brushed charcoal wool with matching detachable scarf detail.",
    careInstructions: "Professional dry clean only.",
    fabricDetails: "75% Wool, 20% Polyamide, 5% Cashmere.",
    fitNote: "Relaxed longline cut.",
    collections: [
      "all",
      "man",
      "man-jackets-coats",
      "jackets-coats",
      "nostalgia-series",
    ],
    images: [
      { url: px(12838392), alt: "Brushed Wool Scarf Overcoat", colorName: "Charcoal" },
      { url: px(38324164), alt: "Brushed Wool Scarf Overcoat full look", colorName: "Black" },
    ],
    colors: [
      {
        name: "Charcoal",
        hex: "#303235",
        imageUrl: px(12838392),
        sizes: [
          { size: "S", stock: 5 },
          { size: "M", stock: 7 },
          { size: "L", stock: 6 },
          { size: "XL", stock: 3 },
        ],
      },
    ],
  },
  {
    handle: "pleated-linen-suit-set-mss26bt019-ivory",
    title: "Pleated Relaxed Trousers",
    sku: "MSS26BT019-IVORY",
    priceCents: 8900,
    gender: "man",
    category: "bottoms",
    tags: ["new-in", "spring-summer-26", "matching-separates"],
    featuredRank: 27,
    description:
      "Clean double-pleated menswear trousers cut in a breathable cotton-linen weave with extended waist tab and side adjusters.",
    careInstructions: "Dry clean or cold gentle wash. Steam to shape.",
    fabricDetails: "58% Linen, 42% Cotton.",
    fitNote: "Relaxed straight leg. True to size.",
    collections: [
      "all",
      "man",
      "man-apparel-new-in",
      "man-bottoms",
      "man-spring-summer-26",
      "matching-separates",
    ],
    images: [
      { url: px(5273731), alt: "Pleated Relaxed Trousers in Ivory", colorName: "Ivory" },
      { url: px(38697606), alt: "Pleated Relaxed Trousers in Slate", colorName: "Slate" },
    ],
    colors: [
      {
        name: "Ivory",
        hex: "#F0ECE3",
        imageUrl: px(5273731),
        sizes: [
          { size: "S", stock: 6 },
          { size: "M", stock: 10 },
          { size: "L", stock: 8 },
          { size: "XL", stock: 4 },
        ],
      },
      {
        name: "Slate",
        hex: "#6E7073",
        imageUrl: px(38697606),
        sizes: [
          { size: "S", stock: 5 },
          { size: "M", stock: 9 },
          { size: "L", stock: 7 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "matte-poplin-overshirt-mss26sh014-black",
    title: "Matte Poplin Evening Shirt",
    sku: "MSS26SH014-BLACK",
    priceCents: 7200,
    gender: "man",
    category: "tops-blouses",
    tags: ["new-in", "spring-summer-26"],
    featuredRank: 28,
    description:
      "Crisp matte-black cotton shirt cut with a refined point collar, subtle drape, and mother-of-pearl buttons.",
    careInstructions: "Machine wash cold. Hang dry and warm iron.",
    fabricDetails: "100% Compact Cotton Poplin.",
    fitNote: "Relaxed tailored fit.",
    collections: [
      "all",
      "man",
      "man-apparel-new-in",
      "man-shirts-tops",
      "man-spring-summer-26",
    ],
    images: [
      { url: px(31804110), alt: "Matte Poplin Evening Shirt in Black", colorName: "Black" },
      { url: px(38324164), alt: "Matte Poplin Evening Shirt full silhouette", colorName: "Black" },
    ],
    colors: [
      {
        name: "Black",
        hex: "#111111",
        imageUrl: px(31804110),
        sizes: [
          { size: "XS", stock: 4 },
          { size: "S", stock: 8 },
          { size: "M", stock: 10 },
          { size: "L", stock: 7 },
          { size: "XL", stock: 4 },
        ],
      },
    ],
  },

  // ======================== SWEATERS & CARDIGANS ========================
  {
    handle: "brushed-alpaca-cardigan-waw26kn003-oat",
    title: "Brushed Knit Wrap Cardigan",
    sku: "WAW26KN003-OAT",
    priceCents: 9800,
    gender: "woman",
    category: "sweaters-cardigans",
    tags: ["new-in", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 30,
    description:
      "Lofty, soft-hand cardigan knitted with tactile brushed yarn in a versatile oatmeal shade. Wide ribbed cuffs and a gently sloping neckline lend effortless poise.",
    careInstructions: "Hand wash cold using wool detergent. Dry flat away from direct heat.",
    fabricDetails: "42% Alpaca Blend, 35% Merino Wool, 23% Polyamide.",
    fitNote: "Relaxed fit. Model wears size S.",
    collections: [
      "all",
      "sweaters-cardigans",
      "woman-sweaters-cardigans",
      "woman",
      "woman-apparel-new-in",
      "nostalgia-series",
    ],
    images: [
      { url: px(11446757), alt: "Brushed Knit Wrap Cardigan in Oat", colorName: "Oatmeal" },
      { url: px(11446772), alt: "Brushed Knit Wrap Cardigan second angle", colorName: "Oatmeal" },
    ],
    colors: [
      {
        name: "Oatmeal",
        hex: "#D6CBBF",
        imageUrl: px(11446757),
        sizes: [
          { size: "XS", stock: 6 },
          { size: "S", stock: 9 },
          { size: "M", stock: 11 },
          { size: "L", stock: 4 },
          { size: "XL", stock: 2 },
        ],
      },
    ],
  },
  {
    handle: "funnel-neck-merino-sweater-waw26kn015-sand",
    title: "Funnel-Neck Merino Sweater",
    sku: "WAW26KN015-SAND",
    priceCents: 9200,
    gender: "woman",
    category: "sweaters-cardigans",
    tags: ["new-in", "matching-separates"],
    isFeatured: true,
    featuredRank: 31,
    description:
      "Sculpted funnel-neck pullover knitted in medium-gauge pure merino wool. Designed with raglan sleeves and refined tonal ribbing at the collar and hem.",
    careInstructions: "Hand wash cold and reshape flat on a towel.",
    fabricDetails: "100% Extra-Fine Merino Wool.",
    fitNote: "True to size with generous sleeves.",
    collections: [
      "all",
      "sweaters-cardigans",
      "woman-sweaters-cardigans",
      "woman",
      "matching-separates",
    ],
    images: [
      { url: px(6995900), alt: "Funnel-Neck Merino Sweater in Sand", colorName: "Sand" },
      { url: px(6995898), alt: "Funnel-Neck Merino Sweater collar detail", colorName: "Sand" },
    ],
    colors: [
      {
        name: "Sand",
        hex: "#CFC2B2",
        imageUrl: px(6995900),
        sizes: [
          { size: "XS", stock: 5 },
          { size: "S", stock: 8 },
          { size: "M", stock: 7 },
          { size: "L", stock: 0 },
          { size: "XL", stock: 3 },
        ],
      },
    ],
  },
  {
    handle: "chunky-rib-crewneck-uaw26kn021-cream",
    title: "Heavyweight Fisherman Crewneck",
    sku: "UAW26KN021-CREAM",
    priceCents: 10800,
    gender: "unisex",
    category: "sweaters-cardigans",
    tags: ["new-in", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 32,
    description:
      "Textured fisherman-rib sweater spun from warm ivory and oatmeal wool-cotton yarn. Designed as an effortless unisex silhouette with structured saddle shoulders.",
    careInstructions: "Dry clean or cold hand wash. Do not hang; fold to store.",
    fabricDetails: "60% Organic Cotton, 40% Lambswool.",
    fitNote: "Boxy unisex fit. Women may prefer sizing down.",
    collections: [
      "all",
      "sweaters-cardigans",
      "woman-sweaters-cardigans",
      "man-sweaters-cardigans",
      "man",
      "woman",
      "nostalgia-series",
    ],
    images: [
      { url: px(14642651), alt: "Heavyweight Fisherman Crewneck in Cream", colorName: "Cream" },
      { url: px(9603625), alt: "Heavyweight Fisherman Crewneck folded detail", colorName: "Oatmeal" },
    ],
    colors: [
      {
        name: "Cream",
        hex: "#EAE2D4",
        imageUrl: px(14642651),
        sizes: [
          { size: "XS", stock: 4 },
          { size: "S", stock: 10 },
          { size: "M", stock: 12 },
          { size: "L", stock: 8 },
          { size: "XL", stock: 5 },
        ],
      },
      {
        name: "Oatmeal",
        hex: "#C8B8A3",
        imageUrl: px(9603625),
        sizes: [
          { size: "XS", stock: 3 },
          { size: "S", stock: 6 },
          { size: "M", stock: 9 },
          { size: "L", stock: 5 },
          { size: "XL", stock: 3 },
        ],
      },
    ],
  },
  {
    handle: "fine-knit-polo-cardigan-maw26kn029-taupe",
    title: "Fine-Gauge Button Cardigan",
    sku: "MAW26KN029-TAUPE",
    priceCents: 8600,
    gender: "man",
    category: "sweaters-cardigans",
    tags: ["spring-summer-26", "matching-separates"],
    isFeatured: true,
    featuredRank: 33,
    description:
      "Clean-lined button-front knit cardigan in breathable cotton-merino blend with tonal horn buttons. Ideal for layering over crisp tees or tailored shirts.",
    careInstructions: "Machine wash cold on wool cycle. Dry flat.",
    fabricDetails: "65% Combed Cotton, 35% Fine Merino Wool.",
    fitNote: "Regular relaxed fit.",
    collections: [
      "all",
      "sweaters-cardigans",
      "man-sweaters-cardigans",
      "man",
      "man-spring-summer-26",
      "matching-separates",
    ],
    images: [
      { url: px(9603628), alt: "Fine-Gauge Button Cardigan in Taupe", colorName: "Taupe" },
      { url: px(9603624), alt: "Fine-Gauge Button Cardigan palette view", colorName: "Stone" },
    ],
    colors: [
      {
        name: "Taupe",
        hex: "#9E8F7E",
        imageUrl: px(9603628),
        sizes: [
          { size: "S", stock: 7 },
          { size: "M", stock: 10 },
          { size: "L", stock: 8 },
          { size: "XL", stock: 4 },
        ],
      },
      {
        name: "Stone",
        hex: "#CFC8BE",
        imageUrl: px(9603624),
        sizes: [
          { size: "S", stock: 5 },
          { size: "M", stock: 8 },
          { size: "L", stock: 6 },
          { size: "XL", stock: 0 },
        ],
      },
    ],
  },

  // ======================== BAGS & ACCESSORIES ($59–$199) ========================
  {
    handle: "architectural-leather-tote-acw26bg001-espresso",
    title: "Structured Leather Shopper Tote",
    sku: "ACW26BG001-ESPRESSO",
    priceCents: 19900,
    gender: "unisex",
    category: "bags",
    tags: ["new-in", "wearing-now"],
    isFeatured: true,
    featuredRank: 40,
    description:
      "Crafted from smooth vegetable-tanned leather with clean raw-edge painting, reinforced shoulder straps, and a detachable interior zip pouch. Generously proportioned for a 15-inch laptop and daily essentials.",
    careInstructions:
      "Store upright inside cotton dust bag. Condition twice yearly with neutral leather cream.",
    fabricDetails: "100% Full-Grain Smooth Calf Leather; Suede-Touch Interior.",
    fitNote: "Dimensions: 39 cm (W) × 31 cm (H) × 14 cm (D). Strap drop: 26 cm.",
    collections: ["all", "bags", "accessories", "new", "woman", "man"],
    images: [
      { url: px(26316185), alt: "Structured Leather Shopper Tote in Espresso", colorName: "Espresso" },
      { url: px(26316180), alt: "Structured Leather Shopper Tote side angle", colorName: "Espresso" },
      { url: px(26316173), alt: "Structured Leather Shopper Tote close-up", colorName: "Espresso" },
    ],
    colors: [
      {
        name: "Espresso",
        hex: "#4A2E20",
        imageUrl: px(26316185),
        sizes: [{ size: "ONE SIZE", stock: 12 }],
      },
    ],
  },
  {
    handle: "sculpted-top-handle-bag-acw26bg008-cognac",
    title: "Top-Handle Leather Bag",
    sku: "ACW26BG008-COGNAC",
    priceCents: 14900,
    gender: "woman",
    category: "bags",
    tags: ["new-in", "nostalgia-series"],
    isFeatured: true,
    featuredRank: 41,
    description:
      "Refined everyday top-handle bag featuring a magnetic gusset closure, minimal tonal hardware, and an optional adjustable crossbody strap.",
    careInstructions: "Keep away from prolonged direct moisture. Wipe with soft dry cloth.",
    fabricDetails: "100% Smooth Cowhide Leather; Cotton Twill Lining.",
    fitNote: "Dimensions: 28 cm (W) × 21 cm (H) × 11 cm (D).",
    collections: ["all", "bags", "accessories", "woman", "nostalgia-series"],
    images: [
      { url: px(29359844), alt: "Top-Handle Leather Bag in Cognac", colorName: "Cognac" },
      { url: px(29359860), alt: "Top-Handle Leather Bag carried view", colorName: "Cognac" },
      { url: px(29359835), alt: "Top-Handle Leather Bag interior angle", colorName: "Cognac" },
    ],
    colors: [
      {
        name: "Cognac",
        hex: "#7F4F30",
        imageUrl: px(29359844),
        sizes: [{ size: "ONE SIZE", stock: 9 }],
      },
    ],
  },
  {
    handle: "canvas-wood-handle-tote-acw26bg014-ivory",
    title: "Sculpted Handle Canvas Tote",
    sku: "ACW26BG014-IVORY",
    priceCents: 8900,
    gender: "woman",
    category: "bags",
    tags: ["spring-summer-26"],
    isFeatured: true,
    featuredRank: 42,
    description:
      "Minimalist architectural tote crafted in heavyweight ivory cotton canvas with curved solid walnut top handles and internal slip pocket.",
    careInstructions: "Spot clean canvas with cool water and mild soap.",
    fabricDetails: "100% Heavyweight Cotton Canvas; Natural Walnut Wood Handles.",
    fitNote: "Dimensions: 34 cm (W) × 29 cm (H) × 12 cm (D).",
    collections: ["all", "bags", "accessories", "woman", "woman-spring-summer-26"],
    images: [
      { url: px(20380734), alt: "Sculpted Handle Canvas Tote in Ivory", colorName: "Ivory" },
      { url: px(5706269), alt: "Sculpted Handle Bag in Taupe", colorName: "Taupe" },
    ],
    colors: [
      {
        name: "Ivory",
        hex: "#F2EFE8",
        imageUrl: px(20380734),
        sizes: [{ size: "ONE SIZE", stock: 14 }],
      },
      {
        name: "Taupe",
        hex: "#B59C8C",
        imageUrl: px(5706269),
        sizes: [{ size: "ONE SIZE", stock: 6 }],
      },
    ],
  },
  {
    handle: "essential-leather-travel-kit-acw26bg022-saddle",
    title: "Leather Travel Kit",
    sku: "ACW26BG022-SADDLE",
    priceCents: 5900,
    gender: "unisex",
    category: "bags",
    tags: ["new-in"],
    isFeatured: true,
    featuredRank: 43,
    description:
      "Compact zip-around travel organizer crafted in supple grained leather with water-resistant lining and internal card and cable dividers.",
    careInstructions: "Wipe interior with damp cloth; buff exterior with dry cotton.",
    fabricDetails: "100% Grained Leather Exterior; Water-Resistant Nylon Lining.",
    fitNote: "Dimensions: 23 cm (W) × 13 cm (H) × 9 cm (D).",
    collections: ["all", "bags", "accessories", "man", "woman"],
    images: [
      { url: px(29359838), alt: "Leather Travel Kit in Saddle", colorName: "Cognac" },
      { url: px(5689076), alt: "Leather Travel Kit styling view", colorName: "Black" },
    ],
    colors: [
      {
        name: "Cognac",
        hex: "#7A4B2A",
        imageUrl: px(29359838),
        sizes: [{ size: "ONE SIZE", stock: 18 }],
      },
      {
        name: "Black",
        hex: "#181818",
        imageUrl: px(5689076),
        sizes: [{ size: "ONE SIZE", stock: 11 }],
      },
    ],
  },
  {
    handle: "mini-structured-shoulder-bag-acw26bg031-stone",
    title: "Mini Pedestal Crossbody Bag",
    sku: "ACW26BG031-STONE",
    priceCents: 11900,
    gender: "woman",
    category: "bags",
    tags: ["nostalgia-series", "spring-summer-26"],
    isSoldOut: true,
    featuredRank: 44,
    description:
      "Compact structured leather shoulder bag featuring clean geometric corners and a concealed snap closure.",
    careInstructions: "Store in dust bag away from direct sunlight.",
    fabricDetails: "100% Calfskin Leather.",
    fitNote: "Dimensions: 21 cm (W) × 14 cm (H) × 7 cm (D).",
    collections: ["all", "bags", "accessories", "woman", "nostalgia-series"],
    images: [
      { url: px(5706269), alt: "Mini Pedestal Crossbody Bag", colorName: "Taupe" },
    ],
    colors: [
      {
        name: "Taupe",
        hex: "#B89D8D",
        imageUrl: px(5706269),
        sizes: [{ size: "ONE SIZE", stock: 0 }],
      },
    ],
  },
];

interface SeedCollection {
  handle: string;
  title: string;
  subtitle?: string;
  description?: string;
  parentCategory: string;
  sortOrder: number;
  isFeatured?: boolean;
  subPills: { label: string; href: string; tag?: string }[];
}

const WOMAN_PILLS = [
  { label: "All New In", href: "/collections/woman-apparel-new-in" },
  { label: "Nostalgia Series", href: "/collections/nostalgia-series" },
  { label: "Matching Separates", href: "/collections/matching-separates" },
  { label: "Spring Summer '26", href: "/collections/woman-spring-summer-26" },
  { label: "Tops & Blouses", href: "/collections/woman-tops-blouses" },
  { label: "Dresses & Skirts", href: "/collections/woman-dresses-skirts" },
  { label: "Jackets & Coats", href: "/collections/woman-jackets-coats" },
];

const MAN_PILLS = [
  { label: "New In", href: "/collections/man-apparel-new-in" },
  { label: "Jackets & Coats", href: "/collections/man-jackets-coats" },
  { label: "Shirts & Tops", href: "/collections/man-shirts-tops" },
  { label: "Trousers", href: "/collections/man-bottoms" },
  { label: "Knitwear", href: "/collections/man-sweaters-cardigans" },
  { label: "Spring Summer '26", href: "/collections/man-spring-summer-26" },
];

const SHOE_PILLS = [
  { label: "All Shoes", href: "/collections/shoes" },
  { label: "Woman Shoes", href: "/collections/woman-shoes" },
  { label: "Man Shoes", href: "/collections/man-shoes" },
  { label: "Wearing Now", href: "/collections/wearing-now" },
];

const BAG_PILLS = [
  { label: "All Bags", href: "/collections/bags" },
  { label: "All Accessories", href: "/collections/accessories" },
  { label: "Nostalgia Series", href: "/collections/nostalgia-series" },
];

const SEED_COLLECTIONS: SeedCollection[] = [
  {
    handle: "all",
    title: "All Collections",
    subtitle: "COMPLETE ARCHIVE",
    description: "Explore ready-to-wear apparel, crafted footwear, and leather goods.",
    parentCategory: "featured",
    sortOrder: 1,
    isFeatured: true,
    subPills: [
      { label: "New In", href: "/collections/new" },
      { label: "Woman", href: "/collections/woman" },
      { label: "Man", href: "/collections/man" },
      { label: "Shoes", href: "/collections/shoes" },
      { label: "Bags", href: "/collections/bags" },
      { label: "Nostalgia Series", href: "/collections/nostalgia-series" },
      { label: "Matching Separates", href: "/collections/matching-separates" },
    ],
  },
  {
    handle: "new",
    title: "New Arrivals",
    subtitle: "300 NEW STYLES ADDED",
    description: "Latest seasonal arrivals spanning sculptural tailoring, knitwear, and leather essentials.",
    parentCategory: "featured",
    sortOrder: 2,
    isFeatured: true,
    subPills: [
      { label: "Woman New In", href: "/collections/woman-apparel-new-in" },
      { label: "Man New In", href: "/collections/man-apparel-new-in" },
      { label: "Nostalgia Series", href: "/collections/nostalgia-series" },
      { label: "Matching Separates", href: "/collections/matching-separates" },
    ],
  },
  {
    handle: "wearing-now",
    title: "Wearing Now",
    subtitle: "FOOTWEAR & ESSENTIALS",
    description: "Our editors' most-worn loafers, sleek ankle boots, and minimalist pumps for the season.",
    parentCategory: "shoes",
    sortOrder: 3,
    isFeatured: true,
    subPills: SHOE_PILLS,
  },
  {
    handle: "woman",
    title: "Woman",
    subtitle: "READY TO WEAR & ACCESSORIES",
    description: "Refined everyday silhouettes in natural fabrics and muted monochrome tones.",
    parentCategory: "woman",
    sortOrder: 4,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "woman-apparel-new-in",
    title: "Woman New In",
    subtitle: "SPRING SUMMER '26",
    description: "Fresh arrivals in fluid loungewear, architectural shirting, and soft seasonal layering.",
    parentCategory: "woman",
    sortOrder: 5,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "woman-tops-blouses",
    title: "Tops & Blouses",
    subtitle: "WOMAN",
    description: "Crisp cotton poplin, fine ribbed layers, and sheer voile shirting.",
    parentCategory: "woman",
    sortOrder: 6,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "woman-dresses-skirts",
    title: "Dresses & Skirts",
    subtitle: "WOMAN",
    description: "Bias-cut satin columns, breathable linen midis, and tailored skirts.",
    parentCategory: "woman",
    sortOrder: 7,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "woman-bottoms",
    title: "Bottoms & Lounge",
    subtitle: "WOMAN",
    description: "Fluid wide-leg lounge pants, pleated trousers, and studio denim.",
    parentCategory: "woman",
    sortOrder: 8,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "woman-jackets-coats",
    title: "Woman Jackets & Coats",
    subtitle: "OUTERWEAR",
    description: "Double-faced wool overcoats, structured blazers, and longline trench silhouettes.",
    parentCategory: "woman",
    sortOrder: 9,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "woman-sweaters-cardigans",
    title: "Woman Sweaters & Cardigans",
    subtitle: "KNITWEAR",
    description: "Brushed alpaca blends, fine merino pullovers, and tactile ribbed cardigans.",
    parentCategory: "woman",
    sortOrder: 10,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "woman-spring-summer-26",
    title: "Woman Spring Summer '26",
    subtitle: "SEASONAL COLLECTION",
    description: "Light, architectural pieces curated for warm-weather dressing and travel.",
    parentCategory: "woman",
    sortOrder: 11,
    subPills: WOMAN_PILLS,
  },
  {
    handle: "man",
    title: "Man",
    subtitle: "READY TO WEAR & FOOTWEAR",
    description: "Minimalist tailoring, structured outerwear, and elevated wardrobe foundations.",
    parentCategory: "man",
    sortOrder: 12,
    subPills: MAN_PILLS,
  },
  {
    handle: "man-apparel-new-in",
    title: "Man New In",
    subtitle: "SPRING SUMMER '26",
    description: "The newest menswear silhouettes spanning sharp coats, relaxed trousers, and poplin shirting.",
    parentCategory: "man",
    sortOrder: 13,
    subPills: MAN_PILLS,
  },
  {
    handle: "man-shirts-tops",
    title: "Man Shirts & Tops",
    subtitle: "MAN",
    description: "Elevated matte poplin shirting and everyday refined layers.",
    parentCategory: "man",
    sortOrder: 14,
    subPills: MAN_PILLS,
  },
  {
    handle: "man-bottoms",
    title: "Man Trousers & Bottoms",
    subtitle: "MAN",
    description: "Pleated linen-blend trousers and crisp tailored silhouettes.",
    parentCategory: "man",
    sortOrder: 15,
    subPills: MAN_PILLS,
  },
  {
    handle: "man-jackets-coats",
    title: "Man Jackets & Coats",
    subtitle: "OUTERWEAR",
    description: "Melton wool overcoats, unstructured blazers, and refined transitional layering.",
    parentCategory: "man",
    sortOrder: 16,
    subPills: MAN_PILLS,
  },
  {
    handle: "man-sweaters-cardigans",
    title: "Man Sweaters & Knitwear",
    subtitle: "KNITWEAR",
    description: "Fine-gauge cardigans and heavyweight fisherman-rib pullovers.",
    parentCategory: "man",
    sortOrder: 17,
    subPills: MAN_PILLS,
  },
  {
    handle: "man-spring-summer-26",
    title: "Man Spring Summer '26",
    subtitle: "SEASONAL COLLECTION",
    description: "Clean seasonal tailoring crafted for effortless movement.",
    parentCategory: "man",
    sortOrder: 18,
    subPills: MAN_PILLS,
  },
  {
    handle: "jackets-coats",
    title: "Jackets & Coats",
    subtitle: "NEW OUTERWEAR",
    description: "Tailored blazers, double-faced wool coats, and longline trenches for woman and man.",
    parentCategory: "featured",
    sortOrder: 19,
    isFeatured: true,
    subPills: [
      { label: "All Outerwear", href: "/collections/jackets-coats" },
      { label: "Woman Jackets", href: "/collections/woman-jackets-coats" },
      { label: "Man Jackets", href: "/collections/man-jackets-coats" },
    ],
  },
  {
    handle: "sweaters-cardigans",
    title: "Sweaters & Cardigans",
    subtitle: "NEW KNITWEAR",
    description: "Soft merino, brushed alpaca, and tactile fisherman knits in warm neutral tones.",
    parentCategory: "featured",
    sortOrder: 20,
    isFeatured: true,
    subPills: [
      { label: "All Knitwear", href: "/collections/sweaters-cardigans" },
      { label: "Woman Knitwear", href: "/collections/woman-sweaters-cardigans" },
      { label: "Man Knitwear", href: "/collections/man-sweaters-cardigans" },
    ],
  },
  {
    handle: "shoes",
    title: "Shoes",
    subtitle: "FOOTWEAR COLLECTION",
    description: "Hand-finished loafers, minimalist ankle boots, and refined pumps.",
    parentCategory: "shoes",
    sortOrder: 21,
    subPills: SHOE_PILLS,
  },
  {
    handle: "woman-shoes",
    title: "Woman Shoes",
    subtitle: "FOOTWEAR",
    description: "Loafers, pointed kitten pumps, and square-toe leather boots.",
    parentCategory: "shoes",
    sortOrder: 22,
    subPills: SHOE_PILLS,
  },
  {
    handle: "man-shoes",
    title: "Man Shoes",
    subtitle: "FOOTWEAR",
    description: "Minimal Chelsea boots and hand-stitched dress loafers.",
    parentCategory: "shoes",
    sortOrder: 23,
    subPills: SHOE_PILLS,
  },
  {
    handle: "bags",
    title: "Bags",
    subtitle: "LEATHER GOODS",
    description: "Structured shopper totes, top-handle bags, and leather travel kits.",
    parentCategory: "accessories",
    sortOrder: 24,
    isFeatured: true,
    subPills: BAG_PILLS,
  },
  {
    handle: "accessories",
    title: "Accessories",
    subtitle: "BAGS & TRAVEL ESSENTIALS",
    description: "Architectural leather bags, sculpted canvas totes, and compact travel kits.",
    parentCategory: "accessories",
    sortOrder: 25,
    subPills: BAG_PILLS,
  },
  {
    handle: "nostalgia-series",
    title: "Nostalgia Series",
    subtitle: "CURATED EDIT",
    description: "Timeless archival proportions reimagined in modern, tactile fabrics.",
    parentCategory: "featured",
    sortOrder: 26,
    subPills: [
      { label: "Woman New In", href: "/collections/woman-apparel-new-in" },
      { label: "Nostalgia Series", href: "/collections/nostalgia-series" },
      { label: "Matching Separates", href: "/collections/matching-separates" },
    ],
  },
  {
    handle: "matching-separates",
    title: "Matching Separates",
    subtitle: "CURATED EDIT",
    description: "Coordinated sets, tailored blazers, and tonal trousers designed to wear together.",
    parentCategory: "featured",
    sortOrder: 27,
    subPills: [
      { label: "Woman New In", href: "/collections/woman-apparel-new-in" },
      { label: "Nostalgia Series", href: "/collections/nostalgia-series" },
      { label: "Matching Separates", href: "/collections/matching-separates" },
    ],
  },
];

const SEED_HEROES = [
  {
    sectionKey: "biggest-drop",
    sortOrder: 1,
    eyebrow: null,
    title: "OUR BIGGEST DROP OF THE YEAR",
    subtitle: "300 NEW STYLES ADDED",
    imageUrl: "/images/hero-biggest-drop.jpg",
    imageAlt: "Editorial couple in knitwear sitting on a bench holding wildflowers",
    slidesJson: JSON.stringify([
      {
        title: "OUR BIGGEST DROP OF THE YEAR",
        subtitle: "300 NEW STYLES ADDED",
        imageUrl: "/images/hero-biggest-drop.jpg",
        imageAlt: "Editorial couple in knitwear sitting on a bench holding wildflowers",
        ctaPrimaryLabel: "SHOP WOMAN",
        ctaPrimaryHref: "/collections/woman-apparel-new-in",
        ctaSecondaryLabel: "SHOP MAN",
        ctaSecondaryHref: "/collections/man-apparel-new-in",
        textPosition: "lower-center",
      },
      {
        eyebrow: "SPRING SUMMER '26",
        title: "ARCHITECTURAL TAILORING",
        subtitle: "REFINED SILHOUETTES FOR EVERY DAY",
        imageUrl: "/images/hero-biggest-drop-2.jpg",
        imageAlt: "Editorial models walking in sunlit colonnade in tailored blazers",
        ctaPrimaryLabel: "SHOP WOMAN",
        ctaPrimaryHref: "/collections/woman-spring-summer-26",
        ctaSecondaryLabel: "SHOP MAN",
        ctaSecondaryHref: "/collections/man-spring-summer-26",
        textPosition: "lower-center",
      },
    ]),
    ctaPrimaryLabel: "SHOP WOMAN",
    ctaPrimaryHref: "/collections/woman-apparel-new-in",
    ctaSecondaryLabel: "SHOP MAN",
    ctaSecondaryHref: "/collections/man-apparel-new-in",
    textPosition: "lower-center",
    linkedCollectionHandle: "new",
    linkedRailTitle: "NEW",
    linkedRailViewAllHref: "/collections/new",
  },
  {
    sectionKey: "shoes",
    sortOrder: 2,
    eyebrow: null,
    title: "SHOES",
    subtitle: null,
    imageUrl: "/images/hero-shoes.jpg",
    imageAlt: "Close-up editorial photograph of sleek leather loafers and heels on travertine stone",
    slidesJson: JSON.stringify([
      {
        title: "SHOES",
        imageUrl: "/images/hero-shoes.jpg",
        imageAlt: "Close-up editorial photograph of sleek leather loafers and heels on travertine stone",
        ctaPrimaryLabel: "SHOP WOMAN",
        ctaPrimaryHref: "/collections/woman-shoes",
        ctaSecondaryLabel: "SHOP MAN",
        ctaSecondaryHref: "/collections/man-shoes",
        textPosition: "center",
      },
    ]),
    ctaPrimaryLabel: "SHOP WOMAN",
    ctaPrimaryHref: "/collections/woman-shoes",
    ctaSecondaryLabel: "SHOP MAN",
    ctaSecondaryHref: "/collections/man-shoes",
    textPosition: "center",
    linkedCollectionHandle: "wearing-now",
    linkedRailTitle: "WEARING NOW",
    linkedRailViewAllHref: "/collections/wearing-now",
  },
  {
    sectionKey: "jackets-coats",
    sortOrder: 3,
    eyebrow: "NEW",
    title: "JACKETS & COATS",
    subtitle: null,
    imageUrl: "/images/hero-jackets.jpg",
    imageAlt: "Editorial model wearing a woven patterned wool jacket against plaster wall",
    slidesJson: JSON.stringify([
      {
        eyebrow: "NEW",
        title: "JACKETS & COATS",
        imageUrl: "/images/hero-jackets.jpg",
        imageAlt: "Editorial model wearing a woven patterned wool jacket against plaster wall",
        ctaPrimaryLabel: "SHOP WOMAN",
        ctaPrimaryHref: "/collections/woman-jackets-coats",
        ctaSecondaryLabel: "SHOP MAN",
        ctaSecondaryHref: "/collections/man-jackets-coats",
        textPosition: "center",
      },
    ]),
    ctaPrimaryLabel: "SHOP WOMAN",
    ctaPrimaryHref: "/collections/woman-jackets-coats",
    ctaSecondaryLabel: "SHOP MAN",
    ctaSecondaryHref: "/collections/man-jackets-coats",
    textPosition: "center",
    linkedCollectionHandle: "jackets-coats",
    linkedRailTitle: "JACKETS & COATS",
    linkedRailViewAllHref: "/collections/jackets-coats",
  },
  {
    sectionKey: "sweaters-cardigans",
    sortOrder: 4,
    eyebrow: "NEW",
    title: "SWEATERS & CARDIGANS",
    subtitle: null,
    imageUrl: "/images/hero-sweaters.jpg",
    imageAlt: "Woman standing by sunlit window wearing oatmeal knit cardigan holding a leather bag",
    slidesJson: JSON.stringify([
      {
        eyebrow: "NEW",
        title: "SWEATERS & CARDIGANS",
        imageUrl: "/images/hero-sweaters.jpg",
        imageAlt: "Woman standing by sunlit window wearing oatmeal knit cardigan holding a leather bag",
        ctaPrimaryLabel: "SHOP WOMAN",
        ctaPrimaryHref: "/collections/woman-sweaters-cardigans",
        ctaSecondaryLabel: "SHOP MAN",
        ctaSecondaryHref: "/collections/man-sweaters-cardigans",
        textPosition: "center",
      },
    ]),
    ctaPrimaryLabel: "SHOP WOMAN",
    ctaPrimaryHref: "/collections/woman-sweaters-cardigans",
    ctaSecondaryLabel: "SHOP MAN",
    ctaSecondaryHref: "/collections/man-sweaters-cardigans",
    textPosition: "center",
    linkedCollectionHandle: "sweaters-cardigans",
    linkedRailTitle: "SWEATERS & CARDIGANS",
    linkedRailViewAllHref: "/collections/sweaters-cardigans",
  },
  {
    sectionKey: "bags",
    sortOrder: 5,
    eyebrow: null,
    title: "BAGS",
    subtitle: null,
    imageUrl: "/images/hero-bags.jpg",
    imageAlt: "Minimalist luxury editorial still-life of structured leather tote and top-handle bags",
    slidesJson: JSON.stringify([
      {
        title: "BAGS",
        imageUrl: "/images/hero-bags.jpg",
        imageAlt: "Minimalist luxury editorial still-life of structured leather tote and top-handle bags",
        ctaPrimaryLabel: "SHOP NOW",
        ctaPrimaryHref: "/collections/bags",
        textPosition: "center",
      },
    ]),
    ctaPrimaryLabel: "SHOP NOW",
    ctaPrimaryHref: "/collections/bags",
    ctaSecondaryLabel: null,
    ctaSecondaryHref: null,
    textPosition: "center",
    linkedCollectionHandle: "bags",
    linkedRailTitle: "BAGS",
    linkedRailViewAllHref: "/collections/bags",
  },
];

async function seed() {
  console.log("Seeding LAMA Retail database...");

  // 1. Upsert collections
  const collectionIdByHandle = new Map<string, number>();
  for (const col of SEED_COLLECTIONS) {
    const existing = await db
      .select({ id: collections.id })
      .from(collections)
      .where(eq(collections.handle, col.handle))
      .limit(1);

    if (existing[0]) {
      await db
        .update(collections)
        .set({
          title: col.title,
          subtitle: col.subtitle ?? null,
          description: col.description ?? null,
          parentCategory: col.parentCategory,
          sortOrder: col.sortOrder,
          isFeatured: Boolean(col.isFeatured),
          subPillsJson: JSON.stringify(col.subPills),
        })
        .where(eq(collections.id, existing[0].id));
      collectionIdByHandle.set(col.handle, existing[0].id);
    } else {
      const [inserted] = await db
        .insert(collections)
        .values({
          handle: col.handle,
          title: col.title,
          subtitle: col.subtitle ?? null,
          description: col.description ?? null,
          parentCategory: col.parentCategory,
          sortOrder: col.sortOrder,
          isFeatured: Boolean(col.isFeatured),
          subPillsJson: JSON.stringify(col.subPills),
        })
        .returning({ id: collections.id });
      collectionIdByHandle.set(col.handle, inserted.id);
    }
  }

  // 2. Upsert products, images, variants, and collection mappings
  for (let pIdx = 0; pIdx < SEED_PRODUCTS.length; pIdx++) {
    const item = SEED_PRODUCTS[pIdx];
    const existing = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.handle, item.handle))
      .limit(1);

    let productId: number;
    if (existing[0]) {
      productId = existing[0].id;
      await db
        .update(products)
        .set({
          title: item.title,
          sku: item.sku,
          priceCents: item.priceCents,
          compareAtCents: item.compareAtCents ?? null,
          description: item.description,
          careInstructions: item.careInstructions,
          fabricDetails: item.fabricDetails,
          fitNote: item.fitNote,
          gender: item.gender,
          category: item.category,
          tagsJson: JSON.stringify(item.tags),
          badgeText: item.badgeText ?? null,
          isSoldOut: Boolean(item.isSoldOut),
          isFeatured: Boolean(item.isFeatured),
          featuredRank: item.featuredRank,
        })
        .where(eq(products.id, productId));
    } else {
      const [inserted] = await db
        .insert(products)
        .values({
          handle: item.handle,
          title: item.title,
          sku: item.sku,
          priceCents: item.priceCents,
          compareAtCents: item.compareAtCents ?? null,
          description: item.description,
          careInstructions: item.careInstructions,
          fabricDetails: item.fabricDetails,
          fitNote: item.fitNote,
          gender: item.gender,
          category: item.category,
          tagsJson: JSON.stringify(item.tags),
          badgeText: item.badgeText ?? null,
          isSoldOut: Boolean(item.isSoldOut),
          isFeatured: Boolean(item.isFeatured),
          featuredRank: item.featuredRank,
        })
        .returning({ id: products.id });
      productId = inserted.id;
    }

    // Replace images cleanly
    await db.delete(productImages).where(eq(productImages.productId, productId));
    for (let i = 0; i < item.images.length; i++) {
      const img = item.images[i];
      await db.insert(productImages).values({
        productId,
        url: img.url,
        alt: img.alt,
        colorName: img.colorName ?? null,
        sortOrder: i,
      });
    }

    // Upsert variants by SKU to preserve foreign keys on existing carts
    let vSort = 0;
    for (const color of item.colors) {
      const colorSlug = color.name.toUpperCase().replace(/[^A-Z0-9]+/g, "");
      for (const sz of color.sizes) {
        const sizeSlug = sz.size.toUpperCase().replace(/[^A-Z0-9]+/g, "");
        const variantSku = `${item.sku}-${colorSlug}-${sizeSlug}`;
        const existingVar = await db
          .select({ id: productVariants.id })
          .from(productVariants)
          .where(eq(productVariants.sku, variantSku))
          .limit(1);

        if (existingVar[0]) {
          await db
            .update(productVariants)
            .set({
              colorName: color.name,
              colorHex: color.hex,
              size: sz.size,
              imageUrl: color.imageUrl ?? null,
              sortOrder: vSort,
            })
            .where(eq(productVariants.id, existingVar[0].id));
        } else {
          await db.insert(productVariants).values({
            productId,
            colorName: color.name,
            colorHex: color.hex,
            size: sz.size,
            sku: variantSku,
            stockQty: sz.stock,
            imageUrl: color.imageUrl ?? null,
            sortOrder: vSort,
          });
        }
        vSort++;
      }
    }

    // Replace collection links for this product
    await db
      .delete(collectionProducts)
      .where(eq(collectionProducts.productId, productId));
    for (const colHandle of item.collections) {
      const colId = collectionIdByHandle.get(colHandle);
      if (colId) {
        await db
          .insert(collectionProducts)
          .values({
            collectionId: colId,
            productId,
            sortOrder: item.featuredRank,
          })
          .onConflictDoNothing();
      }
    }
  }

  // 3. Upsert hero sections
  for (const hero of SEED_HEROES) {
    const existing = await db
      .select({ id: heroSections.id })
      .from(heroSections)
      .where(eq(heroSections.sectionKey, hero.sectionKey))
      .limit(1);

    if (existing[0]) {
      await db
        .update(heroSections)
        .set({
          sortOrder: hero.sortOrder,
          eyebrow: hero.eyebrow,
          title: hero.title,
          subtitle: hero.subtitle,
          imageUrl: hero.imageUrl,
          imageAlt: hero.imageAlt,
          slidesJson: hero.slidesJson,
          ctaPrimaryLabel: hero.ctaPrimaryLabel,
          ctaPrimaryHref: hero.ctaPrimaryHref,
          ctaSecondaryLabel: hero.ctaSecondaryLabel,
          ctaSecondaryHref: hero.ctaSecondaryHref,
          textPosition: hero.textPosition,
          linkedCollectionHandle: hero.linkedCollectionHandle,
          linkedRailTitle: hero.linkedRailTitle,
          linkedRailViewAllHref: hero.linkedRailViewAllHref,
        })
        .where(eq(heroSections.id, existing[0].id));
    } else {
      await db.insert(heroSections).values(hero);
    }
  }

  // 4. Seed sample customer account + historical order (idempotent)
  const demoEmail = "demo@lamaretail.com";
  const existingUser = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, demoEmail))
    .limit(1);

  let demoUserId: number;
  if (existingUser[0]) {
    demoUserId = existingUser[0].id;
  } else {
    const passwordHash = await bcrypt.hash("Lama2026!", 10);
    const [created] = await db
      .insert(users)
      .values({
        email: demoEmail,
        passwordHash,
        fullName: "Zara Malik",
        phone: "+1 212 555 0184",
        defaultRegion: "int",
      })
      .returning({ id: users.id });
    demoUserId = created.id;
  }

  const sampleOrderNum = "LM-2026-1001";
  const existingOrder = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.orderNumber, sampleOrderNum))
    .limit(1);

  if (!existingOrder[0]) {
    await db.insert(orders).values({
      orderNumber: sampleOrderNum,
      sessionId: `user:${demoUserId}`,
      userId: demoUserId,
      email: demoEmail,
      fullName: "Zara Malik",
      phone: "+1 212 555 0184",
      addressLine1: "420 Mercer Street, Apt 4B",
      city: "New York",
      postalCode: "10012",
      country: "United States",
      regionCode: "int",
      currencyCode: "USD",
      subtotalUsdCents: 18300,
      shippingUsdCents: 0,
      totalUsdCents: 18300,
      displayTotal: "$183",
      paymentMethod: "card",
      status: "SHIPPED",
      itemsJson: JSON.stringify([
        {
          productId: 1,
          variantId: 1,
          title: "Lounge Pants",
          handle: "lounge-pants-waw26bt075-charcoal",
          sku: "WAW26BT075-CHARCOAL",
          colorName: "Charcoal",
          size: "S",
          quantity: 1,
          priceCents: 6800,
          imageUrl: "/images/prod-lounge-pants-1.jpg",
        },
        {
          productId: 2,
          variantId: 2,
          title: "Burnished Penny Loafers",
          handle: "burnished-penny-loafers-wsh26lf004-espresso",
          sku: "WSH26LF004-ESPRESSO",
          colorName: "Espresso",
          size: "38",
          quantity: 1,
          priceCents: 11500,
          imageUrl: px(19335787),
        },
      ]),
    });
  }

  console.log(
    `Seeded ${SEED_COLLECTIONS.length} collections, ${SEED_PRODUCTS.length} products, and ${SEED_HEROES.length} hero sections.`
  );
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
