// The portal and standalone home pages open the same full library.
// The question flow is opt-in, including links to practice pairs and example reports.
export function entryView(params: URLSearchParams, hasSample: boolean) {
  return hasSample || params.get("view") === "quiz" ? "quiz" : "cards";
}
