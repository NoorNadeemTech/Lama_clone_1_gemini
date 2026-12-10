export interface NavLinkItem {
  label: string;
  href: string;
  highlight?: boolean;
}

export interface NavColumn {
  heading: string;
  links: NavLinkItem[];
}

export interface PrimaryNavItem {
  key: "woman" | "man" | "shoes" | "accessories";
  label: string;
  href: string;
  columns: NavColumn[];
  featuredCard: {
    image: string;
    eyebrow: string;
    title: string;
    href: string;
  };
}

export const PRIMARY_NAVIGATION: PrimaryNavItem[] = [
  {
    key: "woman",
    label: "WOMAN",
    href: "/collections/woman",
    columns: [
      {
        heading: "READY TO WEAR",
        links: [
          { label: "NEW IN", href: "/collections/woman-apparel-new-in", highlight: true },
          { label: "TOPS & BLOUSES", href: "/collections/woman-tops-blouses" },
          { label: "DRESSES & SKIRTS", href: "/collections/woman-dresses-skirts" },
          { label: "BOTTOMS & LOUNGE", href: "/collections/woman-bottoms" },
          { label: "JACKETS & COATS", href: "/collections/woman-jackets-coats" },
          { label: "SWEATERS & CARDIGANS", href: "/collections/woman-sweaters-cardigans" },
        ],
      },
      {
        heading: "CURATED EDITS",
        links: [
          { label: "SPRING SUMMER '26", href: "/collections/woman-spring-summer-26" },
          { label: "NOSTALGIA SERIES", href: "/collections/nostalgia-series" },
          { label: "MATCHING SEPARATES", href: "/collections/matching-separates" },
          { label: "SHOP ALL WOMAN", href: "/collections/woman" },
        ],
      },
      {
        heading: "FINISH THE LOOK",
        links: [
          { label: "WOMAN SHOES", href: "/collections/woman-shoes" },
          { label: "LEATHER BAGS", href: "/collections/bags" },
          { label: "WEARING NOW", href: "/collections/wearing-now" },
        ],
      },
    ],
    featuredCard: {
      image: "/images/prod-lounge-pants-1.jpg",
      eyebrow: "SPRING SUMMER '26",
      title: "WOMAN NEW IN",
      href: "/collections/woman-apparel-new-in",
    },
  },
  {
    key: "man",
    label: "MAN",
    href: "/collections/man",
    columns: [
      {
        heading: "READY TO WEAR",
        links: [
          { label: "NEW IN", href: "/collections/man-apparel-new-in", highlight: true },
          { label: "SHIRTS & TOPS", href: "/collections/man-shirts-tops" },
          { label: "TROUSERS & BOTTOMS", href: "/collections/man-bottoms" },
          { label: "JACKETS & COATS", href: "/collections/man-jackets-coats" },
          { label: "SWEATERS & KNITWEAR", href: "/collections/man-sweaters-cardigans" },
        ],
      },
      {
        heading: "CURATED EDITS",
        links: [
          { label: "SPRING SUMMER '26", href: "/collections/man-spring-summer-26" },
          { label: "NOSTALGIA SERIES", href: "/collections/nostalgia-series" },
          { label: "SHOP ALL MAN", href: "/collections/man" },
        ],
      },
      {
        heading: "FOOTWEAR & GOODS",
        links: [
          { label: "MAN SHOES", href: "/collections/man-shoes" },
          { label: "TRAVEL & BAGS", href: "/collections/bags" },
        ],
      },
    ],
    featuredCard: {
      image: "/images/hero-biggest-drop-2.jpg",
      eyebrow: "NEW SEASON",
      title: "MAN OUTERWEAR",
      href: "/collections/man-jackets-coats",
    },
  },
  {
    key: "shoes",
    label: "SHOES",
    href: "/collections/shoes",
    columns: [
      {
        heading: "BY DEPARTMENT",
        links: [
          { label: "ALL SHOES", href: "/collections/shoes", highlight: true },
          { label: "WOMAN SHOES", href: "/collections/woman-shoes" },
          { label: "MAN SHOES", href: "/collections/man-shoes" },
        ],
      },
      {
        heading: "SILHOUETTES",
        links: [
          { label: "LOAFERS & FLATS", href: "/collections/shoes?q=loafer" },
          { label: "BOOTS & BOOTIES", href: "/collections/shoes?q=boot" },
          { label: "PUMPS & HEELS", href: "/collections/shoes?q=pump" },
          { label: "WEARING NOW", href: "/collections/wearing-now" },
        ],
      },
    ],
    featuredCard: {
      image: "/images/hero-shoes.jpg",
      eyebrow: "FOOTWEAR EDIT",
      title: "WEARING NOW",
      href: "/collections/wearing-now",
    },
  },
  {
    key: "accessories",
    label: "ACCESSORIES",
    href: "/collections/accessories",
    columns: [
      {
        heading: "BAGS & LEATHER",
        links: [
          { label: "ALL BAGS", href: "/collections/bags", highlight: true },
          { label: "TOTE BAGS", href: "/collections/bags?q=tote" },
          { label: "TOP HANDLE BAGS", href: "/collections/bags?q=handle" },
          { label: "TRAVEL KITS & SMALL GOODS", href: "/collections/accessories" },
        ],
      },
      {
        heading: "DISCOVER",
        links: [
          { label: "ALL ACCESSORIES", href: "/collections/accessories" },
          { label: "NEW ARRIVALS", href: "/collections/new" },
        ],
      },
    ],
    featuredCard: {
      image: "/images/hero-bags.jpg",
      eyebrow: "LEATHER GOODS",
      title: "NEW BAGS",
      href: "/collections/bags",
    },
  },
];
