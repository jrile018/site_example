import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "shots");
fs.mkdirSync(outDir, { recursive: true });

const base = "http://127.0.0.1:8765";
const pages = [
  { slug: "index",          path: "/" },
  { slug: "faq",            path: "/faq.html" },
  { slug: "backend-search", path: "/backend-search.html" },
  { slug: "sign-up",        path: "/sign-up.html" },
  { slug: "disclaimer",     path: "/disclaimer.html" },
  { slug: "use-policy",     path: "/use-policy.html" },
];
const viewports = [
  { name: "desktop", w: 1440, h: 900 },
  { name: "mobile",  w: 390,  h: 844 },
];

const browser = await chromium.launch();
const errors = [];

for (const v of viewports) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("pageerror", e => errors.push(`[${v.name}] pageerror: ${e.message}`));
  page.on("console", m => {
    if (m.type() === "error") errors.push(`[${v.name}] ${m.text()}`);
  });
  page.on("requestfailed", r => {
    const u = r.url();
    if (!u.includes("favicon")) errors.push(`[${v.name}] reqfail: ${u} (${r.failure()?.errorText})`);
  });

  for (const p of pages) {
    const url = base + p.path;
    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.waitForTimeout(800);

    // hero shot
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(outDir, `${v.name}-${p.slug}-hero.png`), fullPage: false });

    // force-reveal all animated blocks before fullPage screenshot
    await page.evaluate(() => {
      document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("in"));
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);

    // full
    await page.screenshot({ path: path.join(outDir, `${v.name}-${p.slug}-full.png`), fullPage: true });
  }

  await ctx.close();
}

await browser.close();

console.log(errors.length ? "\nISSUES:\n  " + errors.join("\n  ") : "clean: 0 errors");
console.log("shots ->", outDir);
