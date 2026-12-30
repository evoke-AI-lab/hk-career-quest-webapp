import type { MouseEvent } from "react";

// Safari doesn't normally focus a clicked button. Give the native dialog
// a return target for Escape, including when a pointer opened the details.
export function detailTrigger(open: () => void) {
  return {
    "aria-haspopup": "dialog" as const,
    onClick(event: MouseEvent<HTMLButtonElement>) {
      event.currentTarget.focus({preventScroll:true});
      open();
    },
  };
}
