// The portal and standalone home pages open the same full library.
// Never route an active quiz or a sample report through the name preview.
export function entryView(params: URLSearchParams, hasSample: boolean) {
  if (hasSample || params.get("view") === "quiz") return "quiz";
  const code = params.get("profile")?.toUpperCase() || "";
  if (/^[RIASEC]{3}$/.test(code) && new Set(code).size === 3) return "profiles";
  return "cards";
}
