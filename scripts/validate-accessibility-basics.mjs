import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };

const layout = read("src/app/layout.tsx");
const css = read("src/app/globals.css");
assert(/href="#main-content"/.test(layout) && /className="skip-link"/.test(layout), "Global skip link must target main content.");
assert(/:focus-visible/.test(css), "Global stylesheet must define visible keyboard focus.");
assert(/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(css), "Reduced-motion preferences must be respected.");
assert(/@media\s*\(forced-colors:\s*active\)/.test(css), "Forced-colors focus styles must be present.");
assert(/\.skip-link:focus-visible/.test(css), "Skip link must become visible on keyboard focus.");

const pages = [
  "src/app/page.tsx",
  "src/app/routes/page.tsx",
  "src/app/report/page.tsx",
  "src/app/sos/page.tsx",
  "src/app/account/page.tsx",
  "src/app/login/page.tsx",
  "src/app/my-reports/page.tsx",
  "src/app/saved/page.tsx",
  "src/app/admin/page.tsx",
];
const explore = read("src/app/explore/page.tsx");
const safetyMap = read("src/app/safety-map/page.tsx");
assert(explore.includes('redirect("/safety-map")') && /<main\\b[^>]*id="main-content"/.test(safetyMap), "Explore redirect must lead to the canonical Safety Map main-content target.");

for (const path of pages) {
  const source = read(path);
  assert(/<main\b[^>]*id="main-content"/.test(source), `${path} must provide a main-content skip-link target.`);
}

const map = read("src/components/map-canvas.tsx");
const routeMap = read("src/components/route-map.tsx");
for (const [name, source] of [["MapCanvas", map], ["RouteMap", routeMap]]) {
  assert(/role="region"/.test(source) && /aria-label=/.test(source), `${name} must expose a labelled map region.`);
  assert(/role="alert"/.test(source), `${name} must announce map errors as alerts.`);
  assert(/role="status"[^>]*aria-live="polite"/.test(source), `${name} must announce map loading/setup status politely.`);
}

if (failures.length) {
  console.error("Accessibility baseline validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Accessibility baseline validation passed: ${pages.length} route targets, global keyboard focus, reduced motion, forced colors and map status semantics.`);
}
