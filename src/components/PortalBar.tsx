import type { Lang } from "../types/career.ts";
import { ui } from "../../lib/i18n.ts";
import "./portalBar.css";

/**
 * The way back to the 365 portal, above the header, where the other 365 apps have it. The portal passes this app on under its
 * own address, so its front page is "/". Nothing in a build that runs on its own.
 */
export function PortalBar({ lang }: { lang: Lang }) {
  if (!import.meta.env.BUILT_FOR_PORTAL) return null;
  return (
    <div className="portal-bar">
      <a href="/" aria-label={ui(lang)("back", { brand: "365" })}>
        <span aria-hidden="true">←</span> 365
      </a>
    </div>
  );
}
