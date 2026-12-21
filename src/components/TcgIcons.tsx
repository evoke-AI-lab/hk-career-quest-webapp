import type { RiasecKey } from "../types/career.ts";

interface IconProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke heraldic/geometric Trading Card Game elemental crests for Holland RIASEC suits.
 * Zero Unicode emojis — 100% crisp scalable SVG paths.
 */
export function TcgElementCrest({
  code,
  size = 18,
  className,
}: {
  code: RiasecKey;
  size?: number;
  className?: string;
}) {
  switch (code) {
    // R — FORGE: Precision gear-wheel with forged diamond anvil core
    case "R":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 2.5L13.9 5.2L17.2 4.6L17.7 7.9L20.8 9.2L19.5 12L20.8 14.8L17.7 16.1L17.2 19.4L13.9 18.8L12 21.5L10.1 18.8L6.8 19.4L6.3 16.1L3.2 14.8L4.5 12L3.2 9.2L6.3 7.9L6.8 4.6L10.1 5.2L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <polygon
            points="12,8 16,12 12,16 8,12"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );

    // I — AETHER: Dual-orbit astrolabe with four-point discovery star
    case "I":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <ellipse
            cx="12"
            cy="12"
            rx="9.2"
            ry="4.3"
            transform="rotate(35 12 12)"
            stroke="currentColor"
            strokeWidth="1.45"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.2"
            ry="4.3"
            transform="rotate(-35 12 12)"
            stroke="currentColor"
            strokeWidth="1.45"
          />
          <path
            d="M12 6.8L13.4 10.6L17.2 12L13.4 13.4L12 17.2L10.6 13.4L6.8 12L10.6 10.6L12 6.8Z"
            fill="currentColor"
          />
        </svg>
      );

    // A — PRISM: Faceted crystalline prism + atelier calligraphy diamond
    case "A":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <polygon
            points="12,2.5 21,18.8 3,18.8"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M12 2.5V18.8M12 11.2L21 18.8M12 11.2L3 18.8"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.7"
          />
          <polygon points="12,8.4 14.3,12.2 12,15 9.7,12.2" fill="currentColor" />
        </svg>
      );

    // S — VERDANT: Twin protective laurel arcs with central pulse emblem
    case "S":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 20.5C6.5 18.6 3.8 14 4.2 8.2C6.8 8.6 8.9 10.2 9.8 12.6"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M12 20.5C17.5 18.6 20.2 14 19.8 8.2C17.2 8.6 15.1 10.2 14.2 12.6"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M12 4.2L15.2 9.2L12 14.8L8.8 9.2L12 4.2Z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    // E — SOVEREIGN: Geometric three-peak crown with compass spire
    case "E":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M3.5 17.5L5.4 7.5L9.8 11.8L12 4.8L14.2 11.8L18.6 7.5L20.5 17.5H3.5Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <line
            x1="4.5"
            y1="20.2"
            x2="19.5"
            y2="20.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    // C — AEGIS: Heraldic shield with balanced precision cross-scale
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 2.8L19.5 5.8V11.6C19.5 16.4 16.3 19.8 12 21.5C7.7 19.8 4.5 16.4 4.5 11.6V5.8L12 2.8Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M12 7V16.5M8.2 11H15.8"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

/**
 * Faceted crystal rarity diamonds representing HKQF tier (4–6) — replaces Unicode star glyphs.
 */
export function TcgRarityGems({
  level,
  size = 11,
}: {
  level: number;
  size?: number;
}) {
  const count = Math.max(1, Math.min(7, level || 4));
  return (
    <span className="tcg-gem-row" aria-label={`HKQF Level ${count}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <svg
          key={idx}
          width={size}
          height={size}
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="6,0.8 11,6 6,11.2 1,6"
            fill="currentColor"
            fillOpacity="0.92"
          />
          <polygon points="6,2.4 8.8,6 6,5.3 3.2,6" fill="#ffffff" fillOpacity="0.45" />
        </svg>
      ))}
    </span>
  );
}

export function TcgCoinIcon({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.7" />
      <polygon points="10,5.5 14,10 10,14.5 6,10" stroke="currentColor" strokeWidth="1.4" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

export function TcgTrendIcon({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <polyline points="2.5,14.5 7.5,9.5 11.2,12.5 17.2,5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="12.5,5.5 17.2,5.5 17.2,10.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TcgShieldIcon({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M10 2.5L16.5 5V9.8C16.5 13.7 13.8 16.5 10 17.8C6.2 16.5 3.5 13.7 3.5 9.8V5L10 2.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" fill="currentColor" fillOpacity="0.16" />
      <polyline points="7.2,10 9.2,12 13,8" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TcgDemandBoltIcon({ size = 11, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <polygon points="9,1.2 3.2,9 7.6,9 6.8,14.8 12.8,7 8.4,7" fill="currentColor" />
    </svg>
  );
}

export function TcgDiamondPip({ size = 8, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" fill="none" className={className} aria-hidden="true">
      <polygon points="5,0.8 9.2,5 5,9.2 0.8,5" fill="currentColor" />
    </svg>
  );
}

export function TcgCheckIcon({ size = 11, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <polyline points="2.5,7.3 5.6,10.5 11.6,3.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TcgAlertIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <polygon points="10,2.2 18.2,17 1.8,17" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="currentColor" fillOpacity="0.14" />
      <line x1="10" y1="7.4" x2="10" y2="12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="10" cy="14.5" r="1" fill="currentColor" />
    </svg>
  );
}

/**
 * 5-level semantic SVG response glyphs for all-point labeled Likert tiles.
 * Zero Unicode emojis — crisp scalable line/fill vectors across light & dark themes.
 */
export function TcgMoodIcon({
  level,
  size = 20,
  className,
}: {
  level: 0 | 1 | 2 | 3 | 4;
  size?: number;
  className?: string;
}) {
  switch (level) {
    // 0: Strongly Dislike ("No way") — crisp crossed-eye strong frown
    case 0:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.1" />
          <path d="M7.8 8.3L10.2 10.7M10.2 8.3L7.8 10.7" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
          <path d="M13.8 8.3L16.2 10.7M16.2 8.3L13.8 10.7" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
          <path d="M8.2 16.4C9.2 14.5 14.8 14.5 15.8 16.4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    // 1: Dislike ("Not really") — gentle frown
    case 1:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.08" />
          <circle cx="9" cy="10" r="1.2" fill="currentColor" />
          <circle cx="15" cy="10" r="1.2" fill="currentColor" />
          <path d="M8.8 15.8C10 14.6 14 14.6 15.2 15.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    // 2: Unsure / Neutral ("Meh") — calm flat line
    case 2:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.07" />
          <circle cx="9" cy="10" r="1.2" fill="currentColor" />
          <circle cx="15" cy="10" r="1.2" fill="currentColor" />
          <line x1="8.8" y1="15" x2="15.2" y2="15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    // 3: Like ("Sounds fun") — warm smile
    case 3:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.08" />
          <circle cx="9" cy="9.8" r="1.25" fill="currentColor" />
          <circle cx="15" cy="9.8" r="1.25" fill="currentColor" />
          <path d="M8.5 14.3C9.6 16.1 14.4 16.1 15.5 14.3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    // 4: Strongly Like ("Love it!") — beaming smile + star-spark eyes
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.14" />
          <path d="M8.8 7.5L9.5 9.1L11.1 9.8L9.5 10.5L8.8 12.1L8.1 10.5L6.5 9.8L8.1 9.1L8.8 7.5Z" fill="currentColor" />
          <path d="M15.2 7.5L15.9 9.1L17.5 9.8L15.9 10.5L15.2 12.1L14.5 10.5L12.9 9.8L14.5 9.1L15.2 7.5Z" fill="currentColor" />
          <path d="M8 14C9.1 16.9 14.9 16.9 16 14Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        </svg>
      );
  }
}

