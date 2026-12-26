import "./loading.css";
import { useLayoutEffect, useRef } from "react";
import { RotateCw } from "lucide-react";
import type { Load } from "../data/part.ts";
import type { Lang } from "../types/career.ts";

interface LoadNoticeProps {
  lang: Lang;
  load: Load;
  /** It is the result of the test that is missing, not just a part of the screen. */
  isResult?: boolean;
  onRetry: () => void;
}

/** When the notice goes, a focus inside it goes to what is around it, not to the top of the page. */
function useKeptFocus() {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const notice = box.current!;
    return () => {
      if (!notice.contains(document.activeElement)) return;
      const around: HTMLElement[] = [];
      for (let el = notice.parentElement; el; el = el.parentElement) around.push(el);
      // Once React is done: what was around the notice may be gone as well, or be behind a dialog now.
      queueMicrotask(() => {
        const dialog = document.querySelector<HTMLElement>("[aria-modal=true]");
        const target = around.find((el) => el.isConnected && (!dialog || dialog.contains(el))) ?? dialog;
        if (!target) return;
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      });
    };
  }, []);
  return box;
}

/** In the place of something that is not there yet: that it is loading, or that it failed, with a way to try again. */
export function LoadNotice({ lang, load, isResult = false, onRetry }: LoadNoticeProps) {
  const box = useKeptFocus();
  const tc = lang === "tc";
  const failed = load.state === "failed";
  const loading = isResult
    ? tc
      ? "測驗結果載入中…"
      : "Loading your test result…"
    : tc
    ? "載入中…"
    : "Loading…";

  if (load.failures === 0) {
    return (
      <div ref={box} className="load-notice" role="status">
        <span className="load-spinner" aria-hidden="true" />
        {loading}
      </div>
    );
  }
  return (
    <div ref={box} className="load-notice is-failed">
      <p key={load.state} role={failed ? "alert" : "status"}>
        {!failed
          ? loading
          : tc
          ? `未能載入${isResult ? "測驗結果" : "這部分內容"}。請檢查網絡連線，然後再試一次。`
          : `${isResult ? "Your test result" : "This part"} could not be loaded. Check your connection, then try again.`}
      </p>
      {/* Not `disabled` while it is tried again: the button would lose the focus. */}
      <button
        type="button"
        className="btn-primary load-retry-btn"
        aria-disabled={!failed}
        onClick={failed ? onRetry : undefined}
      >
        <RotateCw size={15} aria-hidden="true" />
        {tc ? "再試一次" : "Try again"}
      </button>
      {/* The sign-in at the portal may have ended, or a new version replaced the files this page asks for. */}
      {load.failures > 1 && (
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
