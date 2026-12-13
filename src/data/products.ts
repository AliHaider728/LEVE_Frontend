import type { ProductBadgeData } from "@/lib/badge";

export type Product = {
  id?: string;
  sku?: string;
  category?: string;
  variationId?: string;
  selectedAttributes?: Record<string, string>;
  requiresVariation?: boolean;
  slug: string;
  number: string;
  name: string;
  ritual: string;
  price: number;
  size: string;
  description: string;
  ingredients: string;
  usage: string;
  benefit: string;
  faq: string;
  image: string;
  hoverImage: string;
  galleryImages?: string[];
  badge?: "Best Seller" | "New" | "Save 20%" | "Limited Stock" | "Sold Out" | string;
  /** Admin-managed custom badge resolved from the API (active, non-expired only). */
  customBadge?: ProductBadgeData | null;
  stock: number;
  stockQuantity?: number | null;
  trackInventory?: boolean;
  inStock?: boolean;
  lowStockThreshold?: number | null;
  rating: number;
  reviewCount: number;
  compareAtPrice?: number | null;
  type: ProductType;
  concerns: Concern[];
  skinTypes: SkinType[];
  addedAt: string;
};

export type ProductType = "Cleanser" | "Sunscreen" | "Cream";
export type Concern = "Dullness" | "Dryness" | "Uneven tone" | "Sensitivity";
export type SkinType = "Dry" | "Oily" | "Combination" | "Normal" | "Sensitive";
export const productTypes: ProductType[] = ["Cleanser", "Sunscreen", "Cream"];
export const concerns: Concern[] = ["Dullness", "Dryness", "Uneven tone", "Sensitivity"];

const R2_BASE = "https://pub-a072adc556d047e0bacc05300ca63f83.r2.dev";

const creamImages = [
  `${R2_BASE}/images/brightening-cream-main.webp`,
  `${R2_BASE}/images/brightening-cream-model.webp`,
  `${R2_BASE}/images/brightening-cream-hand.webp`,
];
const sunscreenImages = [
  `${R2_BASE}/images/tinted-sunscreen-main.webp`,
  `${R2_BASE}/images/tinted-sunscreen-model.webp`,
  `${R2_BASE}/images/tinted-sunscreen-studio.webp`,
];
const washImages = [
  `${R2_BASE}/images/face-wash-main.webp`,
  `${R2_BASE}/images/face-wash-model.webp`,
  `${R2_BASE}/images/face-wash-ritual.webp`,
];

export const products: Product[] = [
  {
    slug: "leva-brightening-cream",
    number: "01",
    name: "LEVA Brightening Cream",
    sku: "LEV-CRM30",
    category: "Creams & Moisturizers",
    ritual: "Step 02 · The Nourishing Veil",
    price: 1650,
    size: "30 G",
    description:
      "LEVA Brightening Cream is a fast-absorbing daily moisturizing and brightening cream. Enriched with ceramides, hyaluronic acid, and alpha arbutin, it replenishes lost moisture, repairs the skin barrier, and promotes a brighter, more even skin tone. Formulated for all skin types, it absorbs effortlessly without greasiness, leaving skin soft, plump, and luminous.",
    ingredients:
      "Aqua, Caprylic/Capric Triglyceride, Cetearyl Alcohol, Niacinamide, Ceramide NP, Sodium Hyaluronate, Alpha Arbutin, Licorice Root Extract, Shea Butter, Vitamin E (Tocopherol), Dimethicone, Glycerin, Phenoxyethanol, Ethylhexylglycerin.",
    usage:
      "Take a dime-sized amount and warm between fingertips. Smooth evenly over cleansed face and neck in gentle upward circular motions until fully absorbed. Use morning and evening as Step 02 of your ritual.",
    benefit:
      "A fast-absorbing daily moisturizer enriched with ceramides, hyaluronic acid, and alpha arbutin to replenish moisture, restore the skin barrier, and reveal a radiant glow.",
    faq:
      "Is LEVA Brightening Cream suitable for oily or sensitive skin? Yes, the formula is lightweight and non-comedogenic, absorbing quickly without clogging pores or feeling greasy. Suitable for dry, normal, combination, and sensitive skin.",
    image: creamImages[0],
    hoverImage: creamImages[0],
    galleryImages: creamImages,
    badge: "Best Seller",
    type: "Cream",
    concerns: ["Dullness", "Uneven tone", "Dryness"],
    skinTypes: ["Dry", "Normal", "Combination"],
    addedAt: "2026-06-01",
    stock: 9999,
    trackInventory: false,
    inStock: true,
    rating: 5.0,
    reviewCount: 20,
    compareAtPrice: null,
  },
  {
    slug: "leva-tinted-sunblock",
    number: "02",
    name: "LEVA Tinted Sunblock",
    sku: "LEV-TSPF50",
    category: "Sunblock & Sunscreen",
    ritual: "Step 03 · The Daily Shield",
    price: 1500,
    size: "SPF 50 · PA+++ (50 ML)",
    description:
      "LEVA Tinted Sunblock delivers broad-spectrum SPF 50 PA+++ protection against UVA and UVB rays while infusing skin with a lightweight, universal tint. It blurs imperfections and redness with a natural dewy finish, formulated specifically for everyday wear in Pakistan without white cast or sticky residue.",
    ingredients:
      "Aqua, Zinc Oxide, Titanium Dioxide, Ethylhexyl Methoxycinnamate, Niacinamide, Sodium Hyaluronate, Vitamin E (Tocopherol), Cyclopentasiloxane, Iron Oxides (Natural Mineral Tint), Silica, Glycerin, Phenoxyethanol, Ethylhexylglycerin.",
    usage:
      "Apply generously and evenly to face, neck, and exposed skin 15 minutes before sun exposure. Gently blend with fingertips or a beauty sponge. Reapply every 2 hours, or after sweating or towel drying. Can be worn alone or as a primer under makeup.",
    benefit:
      "Broad-spectrum SPF 50 PA+++ protection with a sheer universal tint for a radiant, non-greasy finish without white cast.",
    faq:
      "Will it leave a white cast or feel heavy? No, LEVA Tinted Sunblock uses micronized mineral filters with a sheer universal tint that blends naturally across Pakistani skin tones with an oil-free, weightless feel.",
    image: sunscreenImages[0],
    hoverImage: sunscreenImages[0],
    galleryImages: sunscreenImages,
    badge: "New",
    type: "Sunscreen",
    concerns: ["Dullness", "Dryness"],
    skinTypes: ["Dry", "Normal", "Combination", "Oily"],
    addedAt: "2026-09-15",
    stock: 9999,
    trackInventory: false,
    inStock: true,
    rating: 4.9,
    reviewCount: 25,
    compareAtPrice: null,
  },
  {
    slug: "leva-face-wash",
    number: "03",
    name: "LEVA Face Wash",
    sku: "LEV-FW145",
    category: "Face Wash & Cleansers",
    ritual: "Step 01 · The Cleanse",
    price: 1450,
    size: "145 ML",
    description:
      "LEVA Face Wash is a gentle, refreshing daily facial cleanser formulated to purify and revitalize the skin. Enriched with niacinamide, pro-vitamin B5, and soothing botanical extracts, it effectively removes dirt, excess oil, and impurities while maintaining the skin barrier without tightness or dryness.",
    ingredients:
      "Aqua, Glycerin, Sodium Cocoyl Isethionate, Cocamidopropyl Betaine, Niacinamide, Panthenol (Pro-Vitamin B5), Aloe Barbadensis Leaf Juice, Allantoin, Chamomile Extract, Citric Acid, Phenoxyethanol, Ethylhexylglycerin.",
    usage:
      "Dispense 1-2 pumps onto damp hands and work into a gentle lather. Massage gently over face and neck in circular motions for 30–60 seconds, avoiding the eye area. Rinse thoroughly with lukewarm water and pat dry. Use morning and night as Step 01 of your ritual.",
    benefit:
      "A gentle, purifying daily face wash that deeply cleanses pores without stripping natural moisture, leaving skin fresh, soft, and balanced.",
    faq:
      "Is LEVA Face Wash suitable for daily use on acne-prone or sensitive skin? Yes, it is soap-free, sulfate-free, and formulated at skin-friendly pH. It cleanses deeply while keeping the skin barrier calm and hydrated.",
    image: washImages[0],
    hoverImage: washImages[0],
    galleryImages: washImages,
    badge: undefined,
    type: "Cleanser",
    concerns: ["Sensitivity"],
    skinTypes: ["Oily", "Combination", "Normal", "Sensitive"],
    addedAt: "2026-07-20",
    stock: 9999,
    trackInventory: false,
    inStock: true,
    rating: 4.9,
    reviewCount: 30,
    compareAtPrice: null,
  },
];

export const slugAliases: Record<string, string> = {
  "product-01": "leva-brightening-cream",
  "leva-cream": "leva-brightening-cream",
  "product-02": "leva-tinted-sunblock",
  "product-03": "leva-face-wash",
};

export function getProduct(slug: string): Product | undefined {
  const canonical = slugAliases[slug] || slug;
  return products.find((product) => product.slug === canonical || product.slug === slug);
}

export { formatPKR as formatPrice } from "@/config/store";
