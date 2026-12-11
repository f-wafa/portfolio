import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
});
const page = await browser.newPage({ viewport: { width: 320, height: 720 }, colorScheme: "dark" });
await page.goto("http://localhost:3100", { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await page.screenshot({ path: ".evidence/320-hero.png" });
for (const [name, selector] of [
  ["work", "#work"],
  ["github", "#github"],
  ["contact", "#contact"],
]) {
  await page.locator(selector).scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `.evidence/320-${name}.png` });
}
await browser.close();
console.log("done");
