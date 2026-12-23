// Redraws the still pictures of the town: the first paint, the map, and the no-WebGL fallback.
// Run against a local server: node scripts/shoot-town.mjs http://127.0.0.1:4400 (needs playwright and cwebp).
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright");

const base = process.argv[2] ?? "http://127.0.0.1:4400";
const tmp = join(tmpdir(), "town-stills");
mkdirSync(tmp, { recursive: true });
mkdirSync("public/town", { recursive: true });
const places = ["veto", "tagalong", "deltaledger", "forge", "deep-research", "meeting-intelligence", "chatify", "career-assistant", "stock-forecasting"].map((s) => [s, `/work/${s}`]);
const stops = [["town", "/"], ["rooftops", "/#more"], ["harbour", "/#experience"], ["about", "/#about"], ["contact", "/#contact"]];
const only = process.argv.slice(3);

const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const jobs = [...stops, ...places]
  .filter(([n]) => !only.length || only.includes(n))
  .flatMap(([n, path]) => [
    [n, path, 1600, 1000],
    [`${n}-phone`, path, 780, 1688],
  ]);
await Promise.all(
  [0, 1, 2].map(async () => {
    for (let job; (job = jobs.shift()); ) {
      const [name, path, width, height] = job;
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: "light" });
      await page.goto(base + path);
      await page.waitForSelector('.town[data-live="ready"]', { timeout: 20000 });
      await page.addStyleTag({ content: "main,.pins,.top,.rail,.town__still{visibility:hidden!important}" });
      await page.waitForTimeout(name.startsWith("harbour") ? 5000 : 3000);
      const png = join(tmp, `${name}.png`);
      await page.screenshot({ path: png });
      execFileSync("cwebp", ["-quiet", "-q", width > 1000 ? "80" : "68", "-m", "6", png, "-o", `public/town/${name}.webp`]);
      await page.close();
    }
  }),
);
await browser.close();
rmSync(tmp, { recursive: true });
