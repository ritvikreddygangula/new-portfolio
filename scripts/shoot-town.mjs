// Redraws the still pictures of the town: the first paint, the map, and the no-WebGL fallback.
// Run against a local server: node scripts/shoot-town.mjs http://127.0.0.1:4400 (needs playwright and cwebp).
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright");

const base = process.argv[2] ?? "http://127.0.0.1:4400";
const tmp = join(tmpdir(), `town-stills-${process.pid}`);
mkdirSync(tmp, { recursive: true });
for (const time of ["day", "night"]) mkdirSync(`public/town/${time}`, { recursive: true });
const places = ["veto", "stencil", "tagalong", "deltaledger", "forge", "deep-research", "meeting-intelligence", "chatify", "stock-forecasting"].map(
  (s) => [s, `/work/${s}`],
);
const stops = [
  ["town", "/"],
  ["rooftops", "/#more"],
  ["harbour", "/#experience"],
  ["about", "/#about"],
  ["contact", "/#contact"],
];
const only = process.argv.slice(3);

const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const jobs = [...stops, ...places]
  .filter(([n]) => !only.length || only.includes(n))
  .flatMap(([n, path]) =>
    ["day", "night"].flatMap((time) => [
      [`${time}/${n}`, path, 2106, 1300, time],
      [`${time}/${n}-phone`, path, 880, 1174, time],
    ]),
  );
await Promise.all(
  [0, 1, 2, 3].map(async () => {
    for (let job; (job = jobs.shift());) {
      const [name, path, width, height, time] = job;
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: width < 900 ? 1.25 : 1, colorScheme: "light" });
      // Half as much town again around the edges, so one still can be cropped to any window.
      if (width > 900)
        await page.addInitScript(() => addEventListener("DOMContentLoaded", () => document.documentElement.setAttribute("data-bleed", "1.5")));
      await page.addInitScript((t) => localStorage.setItem("theme", t), time === "night" ? "dark" : "light");
      await page.goto(base + path);
      await page.waitForSelector('.town[data-live="ready"]', { timeout: 20000 });
      await page.addStyleTag({ content: ".pins{display:none!important}main,.top,.rail,.town__still{visibility:hidden!important}" });
      await page.waitForTimeout(name.includes("harbour") ? 5000 : 3000);
      const png = join(tmp, `${name.replace("/", "-")}.png`);
      await page.screenshot({ path: png });
      execFileSync("cwebp", ["-quiet", "-q", width > 1000 ? "74" : "66", "-m", "6", png, "-o", `public/town/${name}.webp`]);
      // The map and the tiles show a closer crop.
      if (width > 900 && !name.endsWith("/rooftops"))
        execFileSync("cwebp", [
          "-quiet",
          "-q",
          "78",
          "-crop",
          ...(name.endsWith("/town") ? ["690", "160", "1416", "833"] : ["863", "340", "1054", "620"]),
          "-resize",
          "720",
          "0",
          png,
          "-o",
          `public/town/${name}-thumb.webp`,
        ]);
      await page.close();
    }
  }),
);
await browser.close();
rmSync(tmp, { recursive: true });
