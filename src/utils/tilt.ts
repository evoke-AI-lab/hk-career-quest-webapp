import type { MouseEvent, PointerEvent } from "react";

// Framed proofs accept gestures on the illustration so text remains scrollable.
function tiltTarget(surface: HTMLElement) {
  return surface.closest<HTMLElement>(".tcg-card") ?? surface;
}

// A colour comparison must show the same crop from both viewing angles.
function tiltTargets(surface: HTMLElement) {
  const pair = surface.closest("[data-tilt-pair]");
  return pair ? pair.querySelectorAll<HTMLElement>(".tcg-card") : [tiltTarget(surface)];
}

function tilt({ currentTarget: surface, clientX, clientY }: PointerEvent<HTMLElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bounds = surface.getBoundingClientRect();
  const position = (n: number) => String(Math.max(-1, Math.min(1, 2 * n - 1)));
  for (const card of tiltTargets(surface)) {
    card.style.setProperty("--look-x", position((clientX - bounds.left) / bounds.width));
    card.style.setProperty("--look-y", position((clientY - bounds.top) / bounds.height));
    card.dataset.tilting = "true";
  }
}

function settle({ currentTarget }: PointerEvent<HTMLElement>) {
  for (const card of tiltTargets(currentTarget)) {
    delete card.dataset.tilting;
    card.style.removeProperty("--look-x");
    card.style.removeProperty("--look-y");
  }
}

export const tiltHandlers = {
  onPointerMove(event: PointerEvent<HTMLElement>) {
    const { dataset } = event.currentTarget;
    if (dataset.swipeStart && Math.hypot(event.clientX - Number(dataset.swipeStart), event.clientY - Number(dataset.swipeY)) > 9) {
      dataset.swiped = "true";
    }
    tilt(event);
  },
  onPointerDown(event: PointerEvent<HTMLElement>) {
    const { dataset } = event.currentTarget;
    delete dataset.swiped;
    if (event.pointerType !== "mouse" || event.currentTarget !== tiltTarget(event.currentTarget)) {
      dataset.swipeStart = String(event.clientX);
      dataset.swipeY = String(event.clientY);
    }
    tilt(event);
  },
  onClickCapture(event: MouseEvent<HTMLElement>) {
    // A drag can still synthesize a click on release.
    if (event.detail && event.currentTarget.dataset.swiped) {
      event.stopPropagation();
      delete event.currentTarget.dataset.swiped;
    }
  },
  onPointerCancel: settle,
  onPointerLeave: settle,
  onPointerUp(event: PointerEvent<HTMLElement>) {
    delete event.currentTarget.dataset.swipeStart;
    delete event.currentTarget.dataset.swipeY;
    if (event.pointerType !== "mouse") settle(event);
  },
};
