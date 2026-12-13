"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { badgeExpired, type ProductBadgeData } from "@/lib/badge";

/**
 * Storefront custom product badge. Compact tag / ribbon / pill in the badge's own
 * colours, real HTML text (Poppins, inherited). Animations use transform/opacity
 * only and go static under prefers-reduced-motion; `swing` never pauses. The badge
 * auto-hides once `endsAt` passes (checked after mount — no hydration mismatch).
 *
 * Rendered as a non-interactive overlay (pointer-events: none) so it never blocks
 * the card link or the wishlist heart.
 */
export function ProductBadge({
  badge,
  className = "",
  preview = false,
}: {
  badge: ProductBadgeData | null | undefined;
  className?: string;
  /** Admin preview: show regardless of end date. */
  preview?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (preview || !badge?.endsAt) return;
    const t = Date.parse(badge.endsAt);
    if (Number.isNaN(t)) return;
    const ms = t - Date.now();
    if (ms <= 0) { setExpired(true); return; }
    const id = setTimeout(() => setExpired(true), Math.min(ms, 2 ** 31 - 1));
    return () => clearTimeout(id);
  }, [badge?.endsAt, preview]);

  if (!badge) return null;
  if (!preview && expired) return null;
  if (!preview && badgeExpired(badge.endsAt) && typeof window === "undefined") {
    // SSR: server already filters expired badges, but guard anyway.
    return null;
  }

  const animate =
    reduceMotion || badge.animation === "none" || badge.animation === "shimmer"
      ? undefined
      : badge.animation === "swing"
      ? { rotate: [-5, 5, -5] }
      : { scale: [1, 1.06, 1] }; // pulse

  const transition =
    badge.animation === "swing"
      ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" as const }
      : { duration: 1.8, repeat: Infinity, ease: "easeInOut" as const };

  const radius = badge.style === "pill" ? "9999px" : badge.style === "ribbon" ? "3px" : "6px";

  return (
    <motion.span
      aria-hidden
      className={`pointer-events-none relative inline-flex select-none items-center gap-1 overflow-hidden px-2 py-[3px] text-[10px] font-semibold leading-tight shadow-sm sm:px-2.5 sm:text-xs ${className}`}
      style={{
        backgroundColor: badge.bgColor,
        color: badge.textColor,
        borderRadius: radius,
        transformOrigin: "top center",
        // ribbon: a little folded tail on the right using the accent colour
        ...(badge.style === "ribbon"
          ? { clipPath: "polygon(0 0, 100% 0, calc(100% - 7px) 50%, 100% 100%, 0 100%)", paddingRight: "14px" }
          : null),
      }}
      animate={animate}
      transition={animate ? transition : undefined}
    >
      {/* tag: a small accent "hole" on the left */}
      {badge.style === "tag" && (
        <span
          aria-hidden
          className="inline-block size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: badge.accentColor }}
        />
      )}

      <span className="flex min-w-0 flex-col">
        <span className="truncate uppercase tracking-wide">{badge.text}</span>
        {badge.subtext && (
          <span className="truncate text-[8px] font-medium uppercase tracking-wide opacity-85 sm:text-[9px]">
            {badge.subtext}
          </span>
        )}
      </span>

      {/* shimmer: a highlight sweep (opacity/transform only) */}
      {badge.animation === "shimmer" && !reduceMotion && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(110deg, transparent 30%, ${badge.accentColor}99 50%, transparent 70%)`,
            mixBlendMode: "overlay",
          }}
          initial={{ x: "-120%" }}
          animate={{ x: "120%" }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.6 }}
        />
      )}
    </motion.span>
  );
}

export default ProductBadge;
