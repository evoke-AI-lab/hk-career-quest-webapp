import { useEffect, useRef } from "react";

/** Where something that fills the screen belongs, so that it ends above the on-screen keyboard. */
export function visibleArea(
  { height, scale, offsetTop }: Pick<VisualViewport, "height" | "scale" | "offsetTop">,
  pageHeight: number
) {
  // Zoomed in, `height` is that of a detail of the page. Times the scale it is what the keyboard leaves of the screen.
  const seen = height * scale;
  const pageEnd = Math.max(pageHeight, offsetTop + height);
  return { top: Math.max(0, Math.min(offsetTop, pageEnd - seen)), height: seen };
}

/** Keeps something that fills the screen to the part of it that can be seen: above the on-screen keyboard. */
export function useVisibleArea<T extends HTMLElement = HTMLDivElement>(isOpen: boolean) {
  const box = useRef<T>(null);
  useEffect(() => {
    const visible = window.visualViewport;
    if (!isOpen || !visible) return;
    const fit = () => {
      if (!box.current) return;
      const { top, height } = visibleArea(visible, document.documentElement.clientHeight);
      box.current.style.top = `${top}px`;
      box.current.style.height = `${height}px`;
    };
    fit();
    visible.addEventListener("resize", fit);
    visible.addEventListener("scroll", fit);
    return () => {
      visible.removeEventListener("resize", fit);
      visible.removeEventListener("scroll", fit);
    };
  }, [isOpen]);
  return box;
}
