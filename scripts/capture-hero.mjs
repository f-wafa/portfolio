import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:3100";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(".evidence", { recursive: true });

const browser = await chromium.launch({ executablePath: EDGE, headless: true });

async function open({ width, height, scheme, mobile = false }) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: scheme,
    isMobile: mobile,
    hasTouch: mobile,
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3200);
  return { context, page };
}

for (const scheme of ["light", "dark"]) {
  const { context, page } = await open({ width: 1440, height: 900, scheme });
  await page.screenshot({ path: `.evidence/centered-${scheme}-viewport.png` });
  await page
    .locator('section[aria-labelledby="hero-title"]')
    .screenshot({ path: `.evidence/centered-${scheme}-hero.png` });

  await page.hover('nav[aria-label="Primary"]');
  await page.waitForTimeout(500);
  await page.locator("header").screenshot({ path: `.evidence/centered-${scheme}-nav-hover.png` });
  await context.close();
}

const { context, page } = await open({ width: 390, height: 844, scheme: "light", mobile: true });
await page.screenshot({ path: ".evidence/centered-mobile-viewport.png" });
await page
  .locator('section[aria-labelledby="hero-title"]')
  .screenshot({ path: ".evidence/centered-mobile-hero.png" });
await context.close();

const short = await open({ width: 1366, height: 768, scheme: "light" });
await short.page.screenshot({ path: ".evidence/centered-1366-viewport.png" });
await short.context.close();

await browser.close();
console.log("captured hero viewports");
