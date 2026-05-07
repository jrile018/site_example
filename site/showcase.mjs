import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(__dirname, "..", "pics");
fs.mkdirSync(out, { recursive: true });

const BASE = "http://127.0.0.1:8765";

const pages = [
  { slug: "home",      path: "/" },
  { slug: "faq",       path: "/faq.html" },
  { slug: "search",    path: "/backend-search.html" },
  { slug: "signup",    path: "/sign-up.html" },
  { slug: "disclaimer",path: "/disclaimer.html" },
  { slug: "privacy",   path: "/use-policy.html" },
];

const browser = await chromium.launch();

// ---- DESKTOP 1440 ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();

  for (const p of pages) {
    await page.goto(BASE + p.path, { waitUntil: "networkidle" });
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.waitForTimeout(700);

    // hero / above-the-fold
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(out, `01-desktop-${p.slug}-hero.png`), fullPage: false });

    // force reveals for full-page shot
    await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("in")));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(out, `02-desktop-${p.slug}-full.png`), fullPage: true });
  }

  // Section closeups on home
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("in")));
  await page.waitForTimeout(400);

  const sections = [
    { id: ".hero",         name: "10-section-hero" },
    { id: ".ticker",       name: "11-section-ticker" },
    { id: ".coverage",     name: "12-section-coverage" },
    { id: ".band",         name: "13-section-compliance-band" },
    { id: "#pricing",      name: "14-section-pricing" },
    { id: "#faq",          name: "15-section-faq" },
    { id: "footer",        name: "16-section-footer" },
  ];
  for (const s of sections) {
    const el = await page.$(s.id);
    if (!el) continue;
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await el.screenshot({ path: path.join(out, `${s.name}.png`) });
  }

  // Hover state on a pricing plan
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.locator(".plan.featured").hover();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, "20-pricing-hover.png"), fullPage: false });

  // Pricing toggle: yearly
  await page.locator('[data-period="yearly"]').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, "21-pricing-yearly.png"), fullPage: false });
  await page.locator('[data-period="monthly"]').click();

  // FAQ open state
  await page.locator("#faq").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  for (const sum of await page.locator("#faq details.qa summary").all()) {
    await sum.click();
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, "22-faq-all-open.png"), fullPage: false });

  // Backend search demo result
  await page.goto(BASE + "/backend-search.html", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.locator("#dsSearch input").fill("660 Madison Ave");
  await page.locator("#dsSearch button").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, "23-search-results.png"), fullPage: false });

  // Glossary close-up on FAQ
  await page.goto(BASE + "/faq.html", { waitUntil: "networkidle" });
  await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("in")));
  await page.waitForTimeout(400);
  const gloss = await page.$(".gloss-grid");
  if (gloss) {
    await gloss.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await gloss.screenshot({ path: path.join(out, "24-glossary.png") });
  }

  // Dark theme home
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("in")));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, "30-dark-home-hero.png"), fullPage: false });
  await page.screenshot({ path: path.join(out, "31-dark-home-full.png"), fullPage: true });

  await ctx.close();
}

// ---- MOBILE 390 ----
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();

  for (const p of pages) {
    await page.goto(BASE + p.path, { waitUntil: "networkidle" });
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(out, `40-mobile-${p.slug}-hero.png`), fullPage: false });
    await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("in")));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(out, `41-mobile-${p.slug}-full.png`), fullPage: true });
  }
  await ctx.close();
}

await browser.close();
console.log("\nDone. Pics written to", out);
