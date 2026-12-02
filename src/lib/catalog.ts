export type ProductCategory =
  | "Textiles & Handloom"
  | "Pottery & Ceramics"
  | "Woodcraft & Decor";

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  priceUsd: number;
  compareAtUsd?: number;
  weightGrams: number;
  dimensions: string;
  isFragile: boolean;
  originRegion: string;
  artisanName: string;
  artisanRole: string;
  craftHours: number;
  hsCode: string;
  materials: string[];
  careInstructions: string;
  description: string;
  variants: string[];
  image: string;
  badge?: string;
  rating: number;
  reviewCount: number;
  inStock: number;
}

export const PRODUCTS: Product[] = [
  {
    id: "prod-pashmina-throw",
    slug: "himalayan-pashmina-throw",
    name: "Handwoven Himalayan Cashmere-Wool Throw",
    subtitle: "Pit-loom woven in terracotta & raw oatmeal",
    category: "Textiles & Handloom",
    priceUsd: 118,
    compareAtUsd: 145,
    weightGrams: 420,
    dimensions: "200 cm × 90 cm (with hand-twisted fringe)",
    isFragile: false,
    originRegion: "Patan Weaving Guild, Nepal",
    artisanName: "Sita Maharjan",
    artisanRole: "3rd-Generation Handloom Weaver",
    craftHours: 28,
    hsCode: "6214.20",
    materials: ["70% Highland Pashmina Cashmere", "30% Fine Merino Wool", "Botanical Madder Dye"],
    careInstructions: "Dry clean or cold hand wash gently with mild wool soap; dry flat in shade.",
    description:
      "Woven slowly on a traditional wooden pit loom, this generous throw pairs soft highland cashmere with resilient merino wool. Finished with hand-knotted tassels and dyed using sun-cured madder root and walnut husks.",
    variants: ["Terracotta & Oatmeal", "Indigo & Raw Ecru", "Warm Ochre"],
    image: "/images/pashmina-throw.jpg",
    badge: "Bestseller in Australia",
    rating: 4.9,
    reviewCount: 84,
    inStock: 14,
  },
  {
    id: "prod-felted-rug",
    slug: "felted-merino-pebble-rug",
    name: "Artisan Felted Wool Pebble Rug",
    subtitle: "100% hand-rolled natural merino wool felt spheres",
    category: "Textiles & Handloom",
    priceUsd: 148,
    weightGrams: 1850,
    dimensions: "90 cm diameter × 2.5 cm plush pile",
    isFragile: false,
    originRegion: "Bhaktapur Women's Felt Cooperative",
    artisanName: "Maya Tamang & Cooperative",
    artisanRole: "Master Felt Makers (14 Artisans)",
    craftHours: 36,
    hsCode: "5704.90",
    materials: ["100% Pure Carded Wool", "AZO-Free Earth Pigments", "Hand-Stitched Cotton Core"],
    careInstructions: "Vacuum lightly without beater bar; spot clean with cold damp cloth.",
    description:
      "Over 1,100 individually wet-felted wool pebbles hand-stitched tightly together so there is no backing glue to peel. Naturally warm, sound-absorbing, and durable for living rooms, nurseries, or beside the bed.",
    variants: ["Sage, Ochre & Ivory", "Charcoal & Mist", "Warm Desert Earth"],
    image: "/images/felted-rug.jpg",
    badge: "Export Favorite",
    rating: 4.9,
    reviewCount: 62,
    inStock: 9,
  },
  {
    id: "prod-dhaka-runner",
    slug: "dhaka-indigo-table-runner",
    name: "Handloom Dhaka Cotton Table Runner",
    subtitle: "Geometric inlay weave in natural indigo & unbleached cotton",
    category: "Textiles & Handloom",
    priceUsd: 54,
    weightGrams: 310,
    dimensions: "210 cm × 36 cm",
    isFragile: false,
    originRegion: "Palpa Tansen Loom House",
    artisanName: "Bishnu Shrestha",
    artisanRole: "Traditional Dhaka Weaver",
    craftHours: 16,
    hsCode: "6302.51",
    materials: ["100% Combed Handspun Cotton", "Fermented Natural Indigo"],
    careInstructions: "Gentle cold wash separately on first wash; line dry and steam press.",
    description:
      "Every diamond motif is hand-picked thread by thread using bamboo shuttles during weaving—never printed. Crisp yet supple texture that softens beautifully with every wash.",
    variants: ["Deep Indigo & Ecru", "Madder Rust & Sand"],
    image: "/images/dhaka-runner.jpg",
    rating: 4.8,
    reviewCount: 41,
    inStock: 22,
  },
  {
    id: "prod-wool-slippers",
    slug: "boiled-wool-house-slippers",
    name: "Hand-Felted Merino House Slippers",
    subtitle: "Seamless molded wool with stitched vegetable-tanned sole",
    category: "Textiles & Handloom",
    priceUsd: 48,
    weightGrams: 450,
    dimensions: "EU 36–45 / AU Women's 5 – Men's 12",
    isFragile: false,
    originRegion: "Pokhara Valley Craft Studio",
    artisanName: "Laxmi Gurung",
    artisanRole: "Footwear Felt Crafter",
    craftHours: 9,
    hsCode: "6405.20",
    materials: ["100% Boiled Merino Wool", "Soft Suede Non-Slip Sole"],
    careInstructions: "Air out regularly; hand wash cool and reshape on foot while damp.",
    description:
      "Molded seamlessly around wooden shoe lasts using hot mountain water and olive soap. Naturally thermoregulating wool keeps feet warm in Melbourne winters without overheating.",
    variants: ["Oatmeal (AU 6-7 / EU 37-38)", "Oatmeal (AU 8-9 / EU 39-40)", "Charcoal (AU 10-11 / EU 42-43)"],
    image: "/images/wool-slippers.svg",
    badge: "Winter Essential",
    rating: 4.8,
    reviewCount: 53,
    inStock: 28,
  },
  {
    id: "prod-terracotta-pitcher",
    slug: "terracotta-stoneware-pitcher",
    name: "Hand-Thrown Terracotta & Matte Pitcher",
    subtitle: "Wheel-thrown black-and-red valley clay with mineral glaze",
    category: "Pottery & Ceramics",
    priceUsd: 68,
    weightGrams: 1100,
    dimensions: "24 cm H × 15 cm W (1.4L capacity)",
    isFragile: true,
    originRegion: "Thimi Pottery Square",
    artisanName: "Ramesh Prajapati",
    artisanRole: "Master Potter",
    craftHours: 14,
    hsCode: "6912.00",
    materials: ["Local Riverbank Clay", "Lead-Free Matte Ash Glaze"],
    careInstructions: "Hand wash with warm water; double-boxed in honeycomb craft wrap for air transit.",
    description:
      "Thrown on a kick-wheel and fired in a wood-ash kiln for earthy tonal variations. Food-safe glazed interior makes it equally suited for table water or dried botanicals.",
    variants: ["Raw Terracotta & Chalk", "Smoked Clay"],
    image: "/images/terracotta-pitcher.jpg",
    badge: "Small Batch",
    rating: 4.9,
    reviewCount: 37,
    inStock: 11,
  },
  {
    id: "prod-walnut-bowl",
    slug: "walnut-carved-serving-bowl",
    name: "Hand-Carved Himalayan Walnut Bowl",
    subtitle: "Chiseled from seasoned timber & sealed with wild beeswax",
    category: "Woodcraft & Decor",
    priceUsd: 82,
    weightGrams: 880,
    dimensions: "30 cm diameter × 9 cm height",
    isFragile: false,
    originRegion: "Lalitpur Woodcraft Guild",
    artisanName: "Hari Krishna Shakya",
    artisanRole: "Master Woodcarver",
    craftHours: 20,
    hsCode: "4419.90",
    materials: ["Sustainably Salvaged Walnut Timber", "Organic Beeswax & Flax Oil Finish"],
    careInstructions: "Wipe with damp cloth only; condition every few months with food-safe oil. Heat-treated for AU/NZ customs.",
    description:
      "Carved by hand chisel rather than high-speed CNC, leaving subtle tactile gouge facets that catch afternoon light. Kiln heat-treated and certified for Australian and New Zealand timber biosecurity standards.",
    variants: ["Natural Satin Walnut", "Deep Smoked Grain"],
    image: "/images/walnut-bowl.jpg",
    badge: "AU Biosecurity Ready",
    rating: 5.0,
    reviewCount: 49,
    inStock: 8,
  },
  {
    id: "prod-ceramic-tea-set",
    slug: "speckled-ceramic-tea-set",
    name: "Speckled Stoneware Tea Pot & Cups",
    subtitle: "Four-piece minimalist tea ritual set with bamboo handle",
    category: "Pottery & Ceramics",
    priceUsd: 96,
    compareAtUsd: 112,
    weightGrams: 1350,
    dimensions: "Teapot 750ml + Two 180ml Cups",
    isFragile: true,
    originRegion: "Kathmandu Ceramic Collective",
    artisanName: "Anjali Tuladhar",
    artisanRole: "Studio Ceramicist",
    craftHours: 18,
    hsCode: "6912.00",
    materials: ["Iron-Speckled Stoneware", "Bent Cane Handle", "Satin Celadon Interior"],
    careInstructions: "Remove cane handle before washing; cups are dishwasher safe.",
    description:
      "Designed for slow morning pours, featuring a dripless hand-pulled spout and speckled iron-rich glaze that highlights the warmth of raw stoneware.",
    variants: ["Warm Sand Speckle", "River Mist Celadon"],
    image: "/images/ceramic-tea-set.svg",
    rating: 4.9,
    reviewCount: 29,
    inStock: 10,
  },
  {
    id: "prod-candle-holders",
    slug: "mango-wood-brass-candle-set",
    name: "Turned Mango Wood & Hammered Brass Holders",
    subtitle: "Set of 2 sculptural taper holders with hand-beaten brass",
    category: "Woodcraft & Decor",
    priceUsd: 62,
    weightGrams: 720,
    dimensions: "Tall: 21 cm H, Medium: 15 cm H",
    isFragile: false,
    originRegion: "Patan Metal & Timber Studio",
    artisanName: "Dipak Tamrakar",
    artisanRole: "Copper & Brass Repoussé Artisan",
    craftHours: 11,
    hsCode: "9405.50",
    materials: ["Lathe-Turned Mango Wood", "Hand-Hammered Solid Brass"],
    careInstructions: "Dust with dry cloth; polish brass lightly if bright luster is preferred.",
    description:
      "Warm golden mango wood turned on a manual lathe and crowned with hand-planished solid brass candle cups. Brings warm dining glow to modern interiors.",
    variants: ["Warm Teak Finish", "Ebonized Walnut Stain"],
    image: "/images/candle-holders.svg",
    rating: 4.8,
    reviewCount: 33,
    inStock: 17,
  },
];

export const CATEGORIES: Array<"All" | ProductCategory> = [
  "All",
  "Textiles & Handloom",
  "Pottery & Ceramics",
  "Woodcraft & Decor",
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug || p.id === slug);
}

export function filterProducts(params: {
  category?: string;
  query?: string;
  sort?: string;
}): Product[] {
  let list = [...PRODUCTS];

  if (params.category && params.category !== "All") {
    list = list.filter((p) => p.category === params.category);
  }

  if (params.query && params.query.trim()) {
    const q = params.query.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.originRegion.toLowerCase().includes(q) ||
        p.materials.some((m) => m.toLowerCase().includes(q))
    );
  }

  switch (params.sort) {
    case "price-asc":
      list.sort((a, b) => a.priceUsd - b.priceUsd);
      break;
    case "price-desc":
      list.sort((a, b) => b.priceUsd - a.priceUsd);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    default:
      break;
  }

  return list;
}
