import { execFileSync } from "node:child_process";

// A source export may have no .git directory, or live inside an unrelated
// repository. Do not label those files with a parent repository's revision.
function revision() {
  const git = (...args: string[]) => execFileSync("git", args, {
    encoding: "utf8", stdio: ["ignore","pipe","ignore"],
  }).trim();
  try {
    if (!git("rev-parse","--show-prefix")) {
      const head = git("rev-parse","--short=10","HEAD");
      const changed = git("--no-optional-locks","status","--porcelain","--",
        "src","lib","public","index.html","vite*.ts","scripts","package*.json");
      return head + (changed ? "+local" : "");
    }
  } catch { /* Building from an archive works without Git. */ }
  const sha = process.env.GITHUB_SHA ?? "";
  return /^[0-9a-f]{40}$/i.test(sha) ? sha.slice(0,10) : "archive";
}

export const buildId = [revision(), new Date().toISOString().slice(0,19).replace("T"," ")+" UTC"].join(" · ");
