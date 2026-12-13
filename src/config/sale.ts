/**
 * sale.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Fallback configuration for the floating 12.12 "pendulum" sale widget.
 *
 * This file is ONLY the default used when the backend does not provide a
 * `saleWidget` value (e.g. the column has not been configured yet). When the
 * backend returns a configuration it always wins — including when the admin has
 * DISABLED the widget (`enabled: false`), in which case the widget must not
 * render at all.
 *
 * Keep this file framework-free: it is imported by the storefront, the widget
 * component and the admin UI. The backend performs its own authoritative
 * sanitization (see backend/src/mysql-routes/settings.ts).
 */

export interface SaleWidgetColors {
  /** Badge background. */
  background: string;
  /** Primary text colour on the badge. */
  text: string;
  /** Accent colour used for the discount value and highlights. */
  accent: string;
  /** CTA button background. */
  button: string;
  /** CTA button text colour. */
  buttonText: string;
}

export interface SaleWidgetCountdownLabels {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export interface SaleWidgetConfig {
  /** Master on/off switch. When false the widget never renders. */
  enabled: boolean;
  /** Small line above the discount, e.g. "UP TO". */
  preText: string;
  /** Large discount value, e.g. "50%". */
  discountValue: string;
  /** Short word after the discount, e.g. "OFF". */
  suffix: string;
  /** Headline, e.g. "12.12". */
  title: string;
  /** Secondary headline, e.g. "Mega Sale". */
  subtitle: string;
  /** One-line supporting message. */
  tagline: string;
  /** Whether the countdown row is shown. */
  showCountdown: boolean;
  /**
   * Sale end as a `datetime-local` string ("YYYY-MM-DDTHH:mm") or ISO string.
   * Parsed with `new Date(endsAt)`. When the moment has passed the widget hides.
   */
  endsAt: string;
  /** Labels for the four countdown units. */
  countdownLabels: SaleWidgetCountdownLabels;
  /** CTA button text. */
  ctaText: string;
  /** CTA target — a same-site path beginning with "/". */
  ctaLink: string;
  /** Colour palette. */
  colors: SaleWidgetColors;
}

/** Text length caps, mirrored by the backend sanitizer. */
export const SALE_WIDGET_LIMITS = {
  preText: 24,
  discountValue: 12,
  suffix: 12,
  title: 24,
  subtitle: 40,
  tagline: 120,
  label: 16,
  ctaText: 32,
  ctaLink: 200,
} as const;

/** Matches #rgb or #rrggbb (case-insensitive). */
export const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR_RE.test(value.trim());
}

/** A same-site link must begin with a single "/" and not be protocol-relative ("//"). */
export function isSafeSaleLink(value: unknown): value is string {
  return typeof value === "string" && /^\/(?!\/)/.test(value.trim());
}

export const DEFAULT_SALE_WIDGET: SaleWidgetConfig = {
  enabled: true,
  preText: "SPECIAL SALE ON",
  discountValue: "EVERYTHING",
  suffix: "",
  title: "12.12",
  subtitle: "SALE",
  tagline: "Limited Time Only",
  showCountdown: true,
  endsAt: "2026-12-20T23:59:59+05:00",
  countdownLabels: { days: "Days", hours: "Hours", minutes: "Mins", seconds: "Secs" },
  ctaText: "Shop Now",
  ctaLink: "/shop",
  // Blush-pink glass tag with burgundy ink and satin-burgundy ribbon/CTA.
  // background = tag card, text = burgundy ink, accent = ribbon/curl,
  // button = CTA gradient base, buttonText = CTA label.
  colors: {
    background: "#fcdfe7",
    text: "#7a1b38",
    accent: "#9e2146",
    button: "#7a1b38",
    buttonText: "#ffffff",
  },
};

const str = (value: unknown, fallback: string, max: number): string => {
  if (typeof value !== "string") return fallback;
  const clean = value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return clean ? clean.slice(0, max) : fallback;
};

const color = (value: unknown, fallback: string): string =>
  isHexColor(value) ? (value as string).trim().toLowerCase() : fallback;

/**
 * Client-side best-effort normaliser. Returns `null` when nothing usable was
 * provided (so the caller can fall back to DEFAULT_SALE_WIDGET); otherwise
 * returns a fully-populated config with every field defaulted individually.
 * The backend remains the source of truth for persisted values.
 */
export function coerceSaleWidget(raw: unknown): SaleWidgetConfig | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const input = raw as Record<string, unknown>;
  const d = DEFAULT_SALE_WIDGET;
  const labels = (input.countdownLabels && typeof input.countdownLabels === "object"
    ? input.countdownLabels
    : {}) as Record<string, unknown>;
  const colors = (input.colors && typeof input.colors === "object" ? input.colors : {}) as Record<string, unknown>;
  const link = typeof input.ctaLink === "string" ? input.ctaLink.trim() : "";

  return {
    enabled: typeof input.enabled === "boolean" ? input.enabled : d.enabled,
    preText: str(input.preText, d.preText, SALE_WIDGET_LIMITS.preText),
    discountValue: str(input.discountValue, d.discountValue, SALE_WIDGET_LIMITS.discountValue),
    suffix: str(input.suffix, d.suffix, SALE_WIDGET_LIMITS.suffix),
    title: str(input.title, d.title, SALE_WIDGET_LIMITS.title),
    subtitle: str(input.subtitle, d.subtitle, SALE_WIDGET_LIMITS.subtitle),
    tagline: str(input.tagline, d.tagline, SALE_WIDGET_LIMITS.tagline),
    showCountdown: typeof input.showCountdown === "boolean" ? input.showCountdown : d.showCountdown,
    endsAt: typeof input.endsAt === "string" && !Number.isNaN(Date.parse(input.endsAt)) ? input.endsAt : d.endsAt,
    countdownLabels: {
      days: str(labels.days, d.countdownLabels.days, SALE_WIDGET_LIMITS.label),
      hours: str(labels.hours, d.countdownLabels.hours, SALE_WIDGET_LIMITS.label),
      minutes: str(labels.minutes, d.countdownLabels.minutes, SALE_WIDGET_LIMITS.label),
      seconds: str(labels.seconds, d.countdownLabels.seconds, SALE_WIDGET_LIMITS.label),
    },
    ctaText: str(input.ctaText, d.ctaText, SALE_WIDGET_LIMITS.ctaText),
    ctaLink: isSafeSaleLink(link) ? link.slice(0, SALE_WIDGET_LIMITS.ctaLink) : d.ctaLink,
    colors: {
      background: color(colors.background, d.colors.background),
      text: color(colors.text, d.colors.text),
      accent: color(colors.accent, d.colors.accent),
      button: color(colors.button, d.colors.button),
      buttonText: color(colors.buttonText, d.colors.buttonText),
    },
  };
}
