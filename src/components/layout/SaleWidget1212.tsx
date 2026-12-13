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

/** Burgundy ink (text) + CTA label colour. */
const INK = "#7a1b38";
const BTN_TEXT = "#ffffff";

/**
 * Base artwork: the CLEAN gift tag (tag + bow + ribbon + petals + flower and a
 * completely blank tag body). The pill, countdown boxes, side lines and button
 * are NOT printed on it — they are rendered here as real CSS, so the content is
 * one centred vertical column with equal gaps. `sale-tag-clean` is the trimmed
 * copy (708×1281) of "Elegant Pink Gift Tag with Satin Bow".
 */
const ART_SRC = "/sale/sale-tag-clean.webp";
const ART_W = 708;
const ART_H = 1281;

/**
 * The content column sits inside the blank tag body, measured from the trimmed
 * artwork: tag inner spans ≈20%→84% across (centre ≈52%) and the usable body
 * runs ≈28.5%→88.5% down (just below the punch-hole to just above the bottom
 * curve). `space-evenly` then gives equal top/bottom padding AND equal row gaps.
 */
const BODY = { cx: 52, top: 28.5, height: 60, width: 64 } as const;

/** cqw (1cqw = 1% of the tag's rendered width) — every glyph scales with the widget. */
const SIZE = {
  title: 11.5,
  titleTrack: -0.25,
  sale: 5.2,
  saleTrack: 1.6,
  preText: 3.4,
  suffix: 2.6,
  tagline: 4,
  count: 6,
  countLabel: 2.8,
  cta: 4.8,
} as const;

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
 * Auto-fit the big pill word so it fills the pill without overflowing. Sizes are
 * cqw; the pill's usable inner width is ~50cqw (Poppins bold ≈ 0.70em/char).
 */
function discountSize(value: string): number {
  const len = value.length;
  if (len <= 10) return 6.8;
  if (len <= 12) return 6.0;
  if (len <= 16) return 4.9;
  return 4.0;
}

/**
 * The hanging tag: the clean artwork image plus a live, config-driven CSS
 * overlay. The exact same markup renders on the storefront and in the admin
 * live preview.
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
      <span style={{ fontWeight: 600, fontSize: `${SIZE.cta}cqw`, letterSpacing: "0.02cqw", lineHeight: 1 }}>
        {config.ctaText}
      </span>
      <ArrowRight style={{ width: `${SIZE.cta}cqw`, height: `${SIZE.cta}cqw` }} aria-hidden />
    </>
  );

  const ctaStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "2cqw",
    width: "100%",
    padding: "2.4cqw 2cqw",
    borderRadius: "999px",
    color: BTN_TEXT,
    background: "linear-gradient(180deg, #99274b 0%, #6d1630 100%)",
    boxShadow: "0 1.2cqw 2.4cqw rgba(109,22,48,0.28), inset 0 0.5cqw 0.6cqw rgba(255,255,255,0.14)",
    textDecoration: "none",
  };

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
      {/* Base artwork (ribbon + bow + petals + flower + blank tag body). */}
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

      {/* Content column — one centred vertical flex column with equal gaps. */}
      <div
        style={{
          position: "absolute",
          left: `${BODY.cx}%`,
          top: `${BODY.top}%`,
          height: `${BODY.height}%`,
          width: `${BODY.width}%`,
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-evenly",
          color: INK,
          textAlign: "center",
        }}
      >
        {/* 12.12 */}
        <span style={{ fontWeight: 700, fontSize: `${SIZE.title}cqw`, letterSpacing: `${SIZE.titleTrack}cqw`, lineHeight: 1 }}>
          {config.title}
        </span>

        {/* SALE */}
        <span
          style={{
            fontWeight: 500,
            fontSize: `${SIZE.sale}cqw`,
            letterSpacing: `${SIZE.saleTrack}cqw`,
            paddingLeft: `${SIZE.saleTrack}cqw`,
            lineHeight: 1,
          }}
        >
          {config.subtitle}
        </span>

        {/* Pill: "SPECIAL SALE ON" over big auto-fit "EVERYTHING" (+ optional suffix). */}
        <span
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.8cqw",
            maxWidth: "100%",
            padding: "1.6cqw 4cqw",
            borderRadius: "999px",
            background: "linear-gradient(180deg, #ffd2e1 0%, #ff9fc2 100%)",
            boxShadow: "0 1cqw 2cqw rgba(122,27,56,0.16), inset 0 0.9cqw 1.1cqw rgba(255,255,255,0.55)",
          }}
        >
          {config.preText && (
            <span style={{ fontWeight: 600, fontSize: `${SIZE.preText}cqw`, textTransform: "uppercase", letterSpacing: "0.12cqw", lineHeight: 1 }}>
              {config.preText}
            </span>
          )}
          <span style={{ fontWeight: 700, fontSize: `${discCqw}cqw`, textTransform: "uppercase", lineHeight: 1, whiteSpace: "nowrap" }}>
            {config.discountValue}
          </span>
          {config.suffix && (
            <span style={{ fontWeight: 600, fontSize: `${SIZE.suffix}cqw`, textTransform: "uppercase", letterSpacing: "0.12cqw", lineHeight: 1 }}>
              {config.suffix}
            </span>
          )}
        </span>

        {/* "Limited Time Only" — text centred with a thin burgundy line each side. */}
        {config.tagline && (
          <span style={{ display: "flex", alignItems: "center", gap: "2cqw", width: "100%" }}>
            <span style={{ flex: 1, height: "1px", background: "rgba(122,27,56,0.35)" }} aria-hidden />
            <span style={{ fontWeight: 600, fontSize: `${SIZE.tagline}cqw`, letterSpacing: "0.04cqw", lineHeight: 1, whiteSpace: "nowrap" }}>
              {config.tagline}
            </span>
            <span style={{ flex: 1, height: "1px", background: "rgba(122,27,56,0.35)" }} aria-hidden />
          </span>
        )}

        {/* Countdown — 4 CSS boxes. Hidden cleanly when showCountdown is false. */}
        {showCountdown && parts && (
          <span
            aria-label="Time remaining"
            style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.8cqw", width: "100%" }}
          >
            {units.map(({ key, label }) => (
              <span
                key={key}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "1.2cqw 0",
                  borderRadius: "2.5cqw",
                  border: "1px solid rgba(122,27,56,0.18)",
                  background: "rgba(255,255,255,0.55)",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: `${SIZE.count}cqw`, color: INK, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                  {pad(parts[key])}
                </span>
                <span
                  style={{
                    fontWeight: 500,
                    fontSize: `${SIZE.countLabel}cqw`,
                    color: `${INK}cc`,
                    textTransform: "uppercase",
                    letterSpacing: "0.06cqw",
                    marginTop: "0.9cqw",
                    lineHeight: 1,
                  }}
                >
                  {label}
                </span>
              </span>
            ))}
          </span>
        )}

        {/* CTA — the burgundy button; only this is clickable. */}
        {interactive ? (
          <Link to={config.ctaLink} aria-label={config.ctaText} style={{ ...ctaStyle, pointerEvents: "auto" }}>
            {ctaInner}
          </Link>
        ) : (
          <span aria-hidden style={ctaStyle}>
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
        width={isPreview ? "225px" : "100%"}
      />
    </motion.div>
  );

  if (isPreview) {
    return <div className="flex min-h-[400px] items-start justify-center px-4 pb-8 pt-16">{assembly}</div>;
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
