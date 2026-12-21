import { useEffect } from "react";
import { ShieldCheck, X } from "lucide-react";
import type { Lang } from "../types/career.ts";

interface LicensePrivacyModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export function LicensePrivacyModal({ open, lang, onClose }: LicensePrivacyModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="license-privacy-modal"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lic-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet" style={{ maxWidth: 700 }}>
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3
            id="lic-modal-title"
            style={{ margin: 0, fontSize: "1.06rem", display: "flex", alignItems: "center", gap: 8 }}
          >
            <ShieldCheck size={18} style={{ color: "var(--elem-s)" }} />
            {lang === "tc"
              ? "開源商用安全授權及零儲存私隱架構"
              : "Commercial-Safe Open Licences & Zero-Storage Privacy"}
          </h3>
          <button type="button" id="lic-close-btn" className="pill-btn" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="modal-body" style={{ fontSize: "0.89rem", lineHeight: 1.65 }}>
          <p style={{ marginTop: 0 }}>
            {lang === "tc"
              ? "本網站代碼與數據嚴格挑選可安全作開源及商業應用的開放授權，並採用 100% 瀏覽器記憶體運作："
              : "Engineered from 100% commercial-safe open datasets and ephemeral in-browser RAM execution so schools, NGOs, and companies can deploy safely:"}
          </p>
          <ul style={{ paddingLeft: 20, margin: "10px 0" }}>
            <li>
              <strong>Code &amp; Original Bilingual HK Cards:</strong> MIT License (see{" "}
              <code>LICENSE</code>). Free to fork, customize, and deploy commercially or non-commercially.
            </li>
            <li>
              <strong>RIASEC &amp; KSAO:</strong> O*NET® 31.1 Database by USDOL/ETA, licensed under{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
                CC BY 4.0
              </a>
              . Adapted and localized for Hong Kong contexts; does not imply USDOL endorsement.
            </li>
            <li>
              <strong>HK Occupation Earnings &amp; Hours:</strong> Census and Statistics Department
              (C&amp;SD), HKSAR Government Open Data (2026 Q3 GHS &amp; 2025 AEHS) — commercial &amp;
              non-commercial reuse permitted with attribution.
            </li>
            <li>
              <strong>HK 2028 Manpower &amp; Graduate Salaries:</strong> DATA.GOV.HK Open Datasets
              (LWB Report on Manpower Projection <code>B1050016</code> &amp; UGC 2024/25 Average
              Graduate Salaries).
            </li>
            <li>
              <strong>Strict Copyright Hygiene:</strong> Zero proprietary third-party career portals,
              association card decks, or copyrighted university admissions PDFs are redistributed.
            </li>
            <li>
              <strong>Zero-Storage Hybrid AI Guarantee:</strong> All student quiz responses, deck
              bookmarks, and optional BYOK Gemini/OpenAI API keys live strictly inside React RAM
              (never persisted to cookies or browser storage) and wipe completely on refresh.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
