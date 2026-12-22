// Saves a still of every 3D stage, used before the scene loads and where WebGL is missing.
// Needs Playwright (not a dependency of the site) and a running production build:
//   npm run build && npm start -- -p 4400
//   npx -p playwright node scripts/shoot-posters.mjs http://localhost:4400
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(`${process.cwd()}/`)("playwright");

const url = process.argv[2] ?? "http://localhost:4400";
const out = new URL("../public/stage/", import.meta.url);
fs.mkdirSync(out, { recursive: true });
const themed = ["knot", "tight", "undone", "tagalong"];
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu"] });
await Promise.all(
  [["wide", 1440, 900], ["tall", 390, 844]].flatMap(([shape, width, height]) =>
    ["light", "dark"].map(async (theme) => {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: shape === "tall" ? 2 : 1 });
      await context.addInitScript((t) => localStorage.setItem("theme", t), theme);
      const page = await context.newPage();
      for (const path of ["/", "/missing"]) {
        await page.goto(url + path, { waitUntil: "load" });
        for (const stage of await page.locator("[data-stage]").all()) {
          const name = await stage.getAttribute("data-stage");
          if (theme === "dark" && !themed.includes(name)) continue;
          if (path !== "/" && name !== "undone") continue;
          await stage.evaluate((el) => el.scrollIntoView({ block: el.dataset.stage === "knot" ? "start" : "center" }));
          await page.locator(`[data-stage="${name}"][data-live="true"]`).waitFor();
          await page.waitForTimeout(1500);
          const data = await stage.locator("canvas").evaluate((c) => c.toDataURL("image/webp", 0.8));
          fs.writeFileSync(new URL(`${name}-${theme}-${shape}.webp`, out), Buffer.from(data.split(",")[1], "base64"));
        }
      }
      await context.close();
    }),
  ),
);
await browser.close();
