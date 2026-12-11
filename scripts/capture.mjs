import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:3100";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(".evidence", { recursive: true });

const browser = await chromium.launch({ executablePath: EDGE, headless: true });

async function settle(page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((next) => window.scrollTo(0, next), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    for (const image of document.querySelectorAll("img")) image.loading = "eager";
  });
  await page.waitForTimeout(700);
}

const desktop = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  colorScheme: "light",
});
const page = await desktop.newPage();
await page.goto(BASE, { waitUntil: "networkidle" });
await settle(page);
await page.screenshot({ path: ".evidence/home-light-revealed.png", fullPage: true });

for (const [name, selector] of [
  ["about", "#about"],
  ["work", "#work"],
  ["tools", "#tools"],
  ["github", "#github"],
  ["contact", "#contact"],
]) {
  const section = page.locator(selector);
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await section.screenshot({ path: `.evidence/section-${name}.png` });
}

await page.locator('button[aria-label="Switch to dark theme"]').click();
await page.waitForTimeout(800);
await settle(page);
await page.screenshot({ path: ".evidence/home-dark-revealed.png", fullPage: true });
await desktop.close();

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  colorScheme: "light",
  isMobile: true,
  hasTouch: true,
});
const mobilePage = await mobile.newPage();
await mobilePage.goto(BASE, { waitUntil: "networkidle" });
await settle(mobilePage);
await mobilePage.screenshot({ path: ".evidence/home-mobile-revealed.png", fullPage: true });
await mobile.close();

const small = await browser.newContext({
  viewport: { width: 320, height: 720 },
  colorScheme: "dark",
});
const smallPage = await small.newPage();
await smallPage.goto(BASE, { waitUntil: "networkidle" });
await settle(smallPage);
await smallPage.screenshot({ path: ".evidence/home-320-dark.png", fullPage: true });
await small.close();

await browser.close();
console.log("captured");
