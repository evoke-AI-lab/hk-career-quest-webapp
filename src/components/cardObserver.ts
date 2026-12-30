// Share one observer across a grid. Without observer support render the whole batch.
export function createCardObserver() {
  if (typeof IntersectionObserver === "undefined") return;
  const listeners = new Map<Element, (near: boolean) => void>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) listeners.get(entry.target)?.(entry.isIntersecting);
  }, {rootMargin: "1100px 0px"});
  return (node: Element, update: (near: boolean) => void) => {
    listeners.set(node, update);
    observer.observe(node);
    return () => {
      observer.unobserve(node);
      listeners.delete(node);
    };
  };
}
