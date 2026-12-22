import { useEffect, useRef } from "react";

/** Keeps something that fills the screen to the part of it that can be seen: above the on-screen keyboard. */
export function useVisibleArea(isOpen: boolean) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const visible = window.visualViewport;
    if (!isOpen || !visible) return;
    const fit = () => {
      // Zoomed in, the visible part is a detail of the page, not what the keyboard leaves of it.
      if (visible.scale !== 1 || !box.current) return;
      box.current.style.top = `${visible.offsetTop}px`;
      box.current.style.height = `${visible.height}px`;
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
