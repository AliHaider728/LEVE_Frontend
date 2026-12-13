"use client";
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Link, useRouterState } from "@/lib/router-compat";
import { useStoreData } from "@/store/catalog";
import { DEFAULT_SALE_WIDGET, type SaleWidgetConfig } from "@/config/sale";

/**
 * Typography: the widget uses the site's own Poppins (the `--font-poppins`
 * variable set on <html> by the root layout), so it matches the hero "LEVA"
 * look — clean and modern, no serif, no extra font download.
 */
const FONT = "var(--font-poppins), system-ui, -apple-system, sans-serif";

/** Burgundy ink + CTA label colours, matched to the printed artwork (not admin-editable). */
const INK = "#7a1b38";
const BTN_TEXT = "#ffffff";

/**
 * Natural size of the artwork → the wrapper keeps this exact aspect ratio.
 * `sale-tag-crop` is the trimmed tag with ~14.5% of empty space removed (the top
 * hang-strap + one clean band of the empty tag interior), so the printed pill,
 * boxes and button sit higher and the content is balanced. The printed slots are
 * fixed in the image, so every overlay %-coordinate below is measured from THIS crop.
 */
const ART_SRC = "/sale/sale-tag-crop.webp";
const ART_W = 673;
const ART_H = 1084;

/** Storefront routes where the widget must not appear. (/admin never mounts the storefront shell.) */
const HIDDEN_PREFIXES = ["/checkout", "/cart", "/admin"];

type TimeParts = { days: number; hours: number; minutes: number; seconds: number };

function splitRemaining(ms: number): TimeParts {
  const totalSeconds = Math.floor(Math.max(0, ms) / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Overlay element positions, measured from the trimmed artwork and expressed as
 * PERCENTAGES of the wrapper (which has the artwork's aspect ratio). Font sizes
 * are in `cqw` (container-query width units) so every glyph scales with the
 * widget — no fixed px. 1cqw = 1% of the tag's rendered width.
 */
const POS = {
  title: { cx: 52, cy: 30 }, // "12.12" — raised to even the top gaps into the pill
  sale: { cx: 52, cy: 40.5 }, // "SALE" — even gap between 12.12 and the printed pill
  pill: { cx: 52, cy: 50.5 }, // "SPECIAL SALE ON" / "EVERYTHING" (centred in the printed pill)
  tagline: { cx: 52, cy: 61 }, // "Limited Time Only" — vertical centre on the two printed side lines (measured y≈61.0%)
  countdown: { left: 22.5, right: 14.5, top: 63.3, height: 8.4 }, // 4 printed boxes
  button: { left: 26.5, top: 74.3, width: 54, height: 8.2 }, // burgundy CTA
} as const;

const SIZE = {
  title: 11.5, // cqw
  titleTrack: -0.25,
  sale: 5.2,
  saleTrack: 1.5,
  preText: 3.4,
  suffix: 2.6,
  tagline: 3.8,
  count: 6,
  countLabel: 2.8,
  cta: 4.9,
} as const;

/**
 * Auto-fit the big pill word so it fills the pill without overflowing. Sizes are
 * cqw; the pill's usable inner width is ~52cqw, so these keep every bucket inside
 * it for the given character count (Poppins semibold ≈ 0.70em/char).
 */
function discountSize(value: string): number {
  const len = value.length;
  if (len <= 10) return 7.0;
  if (len <= 12) return 6.2;
  if (len <= 16) return 5.0;
  return 4.0;
}

/** Absolutely-centred node, positioned in % of the tag. */
function Mark({
  cx,
  cy,
  children,
  style,
}: {
  cx: number;
  cy: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: `${cx}%`,
        top: `${cy}%`,
        transform: "translate(-50%, -50%)",
        whiteSpace: "nowrap",
        color: INK,
        lineHeight: 1,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * The hanging tag: the artwork image plus a live, config-driven text overlay.
 * The exact same markup renders on the storefront and in the admin live preview.
 */
function SaleTag({
  config,
  remaining,
  interactive,
  width,
}: {
  config: SaleWidgetConfig;
  remaining: number | null;
  interactive: boolean;
  width: string;
}) {
  const parts = remaining === null ? null : splitRemaining(remaining);
  const showCountdown = config.showCountdown && parts !== null;
  const discCqw = discountSize(config.discountValue);

  const units: Array<{ key: keyof TimeParts; label: string }> = [
    { key: "days", label: config.countdownLabels.days },
    { key: "hours", label: config.countdownLabels.hours },
    { key: "minutes", label: config.countdownLabels.minutes },
    { key: "seconds", label: config.countdownLabels.seconds },
  ];

  const ctaInner = (
    <>
      <span style={{ fontWeight: 600, fontSize: `${SIZE.cta}cqw`, letterSpacing: "0.02cqw" }}>{config.ctaText}</span>
      <ArrowRight style={{ width: `${SIZE.cta}cqw`, height: `${SIZE.cta}cqw` }} aria-hidden />
    </>
  );

  return (
    <div
      style={{
        position: "relative",
        width,
        aspectRatio: `${ART_W} / ${ART_H}`,
        containerType: "inline-size",
        fontFamily: FONT,
      }}
    >
      {/* Base artwork (ribbon + bow + petals + flower + empty slots). */}
      <Image
        src={ART_SRC}
        alt=""
        aria-hidden
        fill
        priority={false}
        sizes="(max-width: 767px) 130px, (max-width: 1023px) 200px, 230px"
        style={{ objectFit: "contain", pointerEvents: "none", userSelect: "none" }}
        draggable={false}
      />

      {/* Live text overlay. */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* 12.12 */}
        <Mark cx={POS.title.cx} cy={POS.title.cy} style={{ fontWeight: 700, fontSize: `${SIZE.title}cqw`, letterSpacing: `${SIZE.titleTrack}cqw` }}>
          {config.title}
        </Mark>

        {/* SALE */}
        <Mark
          cx={POS.sale.cx}
          cy={POS.sale.cy}
          style={{ fontWeight: 500, fontSize: `${SIZE.sale}cqw`, letterSpacing: `${SIZE.saleTrack}cqw`, paddingLeft: `${SIZE.saleTrack}cqw` }}
        >
          {config.subtitle}
        </Mark>

        {/* Pill: "SPECIAL SALE ON" over big "EVERYTHING" (+ optional suffix). */}
        <Mark
          cx={POS.pill.cx}
          cy={POS.pill.cy}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1cqw", maxWidth: "54cqw" }}
        >
          {config.preText && (
            <span style={{ fontWeight: 600, fontSize: `${SIZE.preText}cqw`, textTransform: "uppercase", letterSpacing: "0.12cqw", lineHeight: 1 }}>
              {config.preText}
            </span>
          )}
          <span style={{ fontWeight: 700, fontSize: `${discCqw}cqw`, textTransform: "uppercase", lineHeight: 1 }}>
            {config.discountValue}
          </span>
          {config.suffix && (
            <span style={{ fontWeight: 600, fontSize: `${SIZE.suffix}cqw`, textTransform: "uppercase", letterSpacing: "0.12cqw", lineHeight: 1 }}>
              {config.suffix}
            </span>
          )}
        </Mark>

        {/* Limited Time Only (sits between the two thin printed lines) */}
        {config.tagline && (
          <Mark cx={POS.tagline.cx} cy={POS.tagline.cy} style={{ fontWeight: 600, fontSize: `${SIZE.tagline}cqw`, letterSpacing: "0.06cqw" }}>
            {config.tagline}
          </Mark>
        )}

        {/* Countdown — numbers/labels drop into the 4 empty printed boxes. */}
        {showCountdown && parts && (
          <div
            aria-label="Time remaining"
            style={{
              position: "absolute",
              left: `${POS.countdown.left}%`,
              right: `${POS.countdown.right}%`,
              top: `${POS.countdown.top}%`,
              height: `${POS.countdown.height}%`,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
            }}
          >
            {units.map(({ key, label }) => (
              <div key={key} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontWeight: 700, fontSize: `${SIZE.count}cqw`, color: INK, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                  {pad(parts[key])}
                </span>
                <span style={{ fontWeight: 500, fontSize: `${SIZE.countLabel}cqw`, color: `${INK}cc`, textTransform: "uppercase", letterSpacing: "0.08cqw", marginTop: "0.5cqw", lineHeight: 1 }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* CTA — covers exactly the burgundy button shape. */}
        {interactive ? (
          <Link
            to={config.ctaLink}
            aria-label={config.ctaText}
            style={{
              position: "absolute",
              left: `${POS.button.left}%`,
              top: `${POS.button.top}%`,
              width: `${POS.button.width}%`,
              height: `${POS.button.height}%`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "2cqw",
              color: BTN_TEXT,
              pointerEvents: "auto",
              textDecoration: "none",
            }}
          >
            {ctaInner}
          </Link>
        ) : (
          <span
            aria-hidden
            style={{
              position: "absolute",
              left: `${POS.button.left}%`,
              top: `${POS.button.top}%`,
              width: `${POS.button.width}%`,
              height: `${POS.button.height}%`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "2cqw",
              color: BTN_TEXT,
            }}
          >
            {ctaInner}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Floating 12.12 sale widget.
 *
 * Storefront mode (no props): reads the resolved config from the catalog store,
 * hangs fixed from the top-right (under the cart icon) with a gentle pendulum
 * swing, respects the admin on/off switch and the sale end time. No dismissal.
 *
 * Preview mode (`previewConfig` given): renders inline (not fixed) from the
 * supplied config — used by the admin panel's live preview, so what the admin
 * sees is exactly what ships.
 */
export function SaleWidget1212({ previewConfig }: { previewConfig?: SaleWidgetConfig } = {}) {
  const isPreview = Boolean(previewConfig);
  const storeConfig = useStoreData(state => state.settings.saleWidget);
  const ready = useStoreData(state => state.ready);
  const pathname = useRouterState({ select: state => state.location.pathname });
  const config = previewConfig ?? storeConfig ?? DEFAULT_SALE_WIDGET;

  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const endTime = useMemo(() => {
    const parsed = Date.parse(config.endsAt);
    return Number.isNaN(parsed) ? null : parsed;
  }, [config.endsAt]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isPreview || !config.showCountdown || endTime === null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isPreview, config.showCountdown, endTime]);

  const remaining = endTime === null ? null : endTime - now;
  const expired = remaining !== null && remaining <= 0;

  // ── Gating ──────────────────────────────────────────────────────────────
  if (!config.enabled) return null;
  if (!isPreview) {
    if (!mounted || !ready) return null;
    if (expired) return null;
    if (HIDDEN_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(prefix + "/"))) return null;
  }

  const swing = reduceMotion ? undefined : { rotate: [-3.2, 3.2, -3.2] as number[] };

  const assembly = (
    <motion.div
      // Pendulum pivots at the top of the ribbon (≈45% across, very top edge). The swing
      // runs continuously and never pauses or resets on hover/focus/interaction — only
      // prefers-reduced-motion makes it static (swing is undefined then).
      style={{ transformOrigin: "45% 0%" }}
      animate={swing}
      transition={swing ? { duration: 5, repeat: Infinity, ease: "easeInOut" } : undefined}
    >
      <SaleTag
        config={config}
        remaining={config.showCountdown ? remaining : null}
        interactive={!isPreview}
        width={isPreview ? "215px" : "100%"}
      />
    </motion.div>
  );

  if (isPreview) {
    return <div className="flex min-h-[380px] items-start justify-center px-4 pb-8 pt-16">{assembly}</div>;
  }

  return (
    <div
      // pointer-events-none so transparent artwork never blocks the page; only the CTA is clickable.
      // Widths scale with the screen; cqw text scales with the width.
      className="pointer-events-none fixed right-1 z-30 w-[125px] md:right-3 md:w-[195px] lg:right-4 lg:w-[225px]"
      style={{ top: "calc(var(--header-h) - 0.25rem)" }}
      role="complementary"
      aria-label="12.12 sale"
    >
      {assembly}
    </div>
  );
}

export default SaleWidget1212;
