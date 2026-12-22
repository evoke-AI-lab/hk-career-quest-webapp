import { useState } from "react";
import { RotateCw } from "lucide-react";
import type { LoadState } from "../data/part.ts";
import type { Lang } from "../types/career.ts";

interface LoadNoticeProps {
  lang: Lang;
  state: LoadState;
  onRetry: () => void;
}

/** In the place of something that is not there yet: that it is loading, or that it failed, with a way to try again. */
export function LoadNotice({ lang, state, onRetry }: LoadNoticeProps) {
  const [tries, setTries] = useState(0);
  const tc = lang === "tc";

  if (state !== "failed") {
    return (
      <p className="load-notice" role="status">
        <span className="load-spinner" aria-hidden="true" />
        {tc ? "載入中…" : "Loading…"}
      </p>
    );
  }
  return (
    <div className="load-notice is-failed" role="alert">
      <p>
        {tc
          ? "未能載入這部分內容。請檢查網絡連線，然後再試一次。"
          : "This part could not be loaded. Check your connection, then try again."}
      </p>
      <button
        type="button"
        className="btn-primary load-retry-btn"
        onClick={() => {
          setTries(tries + 1);
          onRetry();
        }}
      >
        <RotateCw size={15} aria-hidden="true" />
        {tc ? "再試一次" : "Try again"}
      </button>
      {/* The sign-in at the portal may have ended, or a new version replaced the files this page asks for. */}
      {tries > 0 && (
        <p>
          {tc
            ? "仍然未能載入？重新載入頁面通常可以解決，但你的作答和收藏會被清除。"
            : "Still not working? Reloading the page usually helps, but clears your answers and your deck."}{" "}
          <button type="button" className="load-reload-btn" onClick={() => window.location.reload()}>
            {tc ? "重新載入頁面" : "Reload the page"}
          </button>
        </p>
      )}
    </div>
  );
}
