// Shared, framework-free types + helpers for custom product badges. Imported by
// the Product type, the catalog normaliser, the storefront <ProductBadge /> and
// the admin UI, so the exact same shape flows everywhere.

export type BadgeStyle = "tag" | "ribbon" | "pill";
export type BadgeAnimation = "none" | "swing" | "shimmer" | "pulse";

export interface ProductBadgeData {
  id: string;
  text: string;
  subtext: string | null;
  style: BadgeStyle;
  bgColor: string;
  textColor: string;
  accentColor: string;
  animation: BadgeAnimation;
  /** ISO string; the badge auto-hides once this moment passes. */
  endsAt: string | null;
}

const STYLES: BadgeStyle[] = ["tag", "ribbon", "pill"];
const ANIMATIONS: BadgeAnimation[] = ["none", "swing", "shimmer", "pulse"];
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const color = (value: unknown, fallback: string): string =>
  typeof value === "string" && HEX.test(value.trim()) ? value.trim().toLowerCase() : fallback;

/** Coerce an API `product.badge` object into ProductBadgeData, or null when absent/invalid. */
export function normalizeBadge(raw: unknown): ProductBadgeData | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const text = typeof r.text === "string" ? r.text.trim().slice(0, 40) : "";
  if (!text) return null;
  const subtext = typeof r.subtext === "string" ? r.subtext.trim().slice(0, 60) : "";
  return {
    id: typeof r.id === "string" ? r.id : "",
    text,
    subtext: subtext || null,
    style: STYLES.includes(r.style as BadgeStyle) ? (r.style as BadgeStyle) : "tag",
    bgColor: color(r.bgColor, "#7a1b38"),
    textColor: color(r.textColor, "#ffffff"),
    accentColor: color(r.accentColor, "#f4a7bd"),
    animation: ANIMATIONS.includes(r.animation as BadgeAnimation) ? (r.animation as BadgeAnimation) : "none",
    endsAt: typeof r.endsAt === "string" && r.endsAt ? r.endsAt : null,
  };
}

/** True once a badge's end date has passed. */
export function badgeExpired(endsAt: string | null | undefined, now: number = Date.now()): boolean {
  if (!endsAt) return false;
  const t = Date.parse(endsAt);
  return !Number.isNaN(t) && t <= now;
}
