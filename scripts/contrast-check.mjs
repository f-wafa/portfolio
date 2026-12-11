import { chromium } from "playwright-core";

const BASE = process.env.CONTRAST_BASE ?? "http://localhost:3100";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const browser = await chromium.launch({ executablePath: EDGE, headless: true });

function channel(value) {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance([r, g, b]) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(a, b) {
  const high = Math.max(luminance(a), luminance(b));
  const low = Math.min(luminance(a), luminance(b));
  return (high + 0.05) / (low + 0.05);
}

for (const theme of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.addInitScript((value) => {
    localStorage.setItem("theme", value);
  }, theme);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.locator("body").evaluate((body) => {
    for (const element of body.querySelectorAll("*")) {
      element.scrollIntoView?.({ block: "center" });
    }
  });
  await page.waitForTimeout(1200);

  const samples = await page.evaluate(() => {
    function parse(value) {
      const match = value.match(/rgba?\(([^)]+)\)/);
      if (!match) return null;
      const parts = match[1]
        .split(/[,/ ]+/)
        .filter(Boolean)
        .map(Number);
      return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
    }
    function blend(top, bottom) {
      const a = top.a;
      return {
        r: Math.round(top.r * a + bottom.r * (1 - a)),
        g: Math.round(top.g * a + bottom.g * (1 - a)),
        b: Math.round(top.b * a + bottom.b * (1 - a)),
        a: 1,
      };
    }
    function background(element) {
      const layers = [];
      for (let node = element; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.backgroundImage !== "none") return null;
        const parsed = parse(style.backgroundColor);
        if (parsed && parsed.a > 0) {
          layers.push(parsed);
          if (parsed.a === 1) break;
        }
      }
      let result = { r: 255, g: 255, b: 255, a: 1 };
      for (const layer of layers.reverse()) result = blend(layer, result);
      return result;
    }
    const output = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      if (!text) continue;
      const element = node.parentElement;
      if (!element || seen.has(element)) continue;
      if (element.closest("[aria-hidden='true'], svg, script, style, noscript")) continue;
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || style.display === "none") continue;
      if (Number(style.opacity) === 0) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const foreground = parse(style.color);
      const behind = background(element);
      if (!foreground || !behind) continue;
      seen.add(element);
      const size = parseFloat(style.fontSize);
      const weight = Number(style.fontWeight) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      output.push({
        text: text.slice(0, 60),
        selector: `${element.tagName.toLowerCase()}.${String(element.className).split(" ")[0] ?? ""}`,
        foreground,
        background: behind,
        size,
        weight,
        large,
      });
    }
    return output;
  });

  let lowest = null;
  const failures = [];
  for (const sample of samples) {
    const value = ratio(
      [sample.foreground.r, sample.foreground.g, sample.foreground.b],
      [sample.background.r, sample.background.g, sample.background.b],
    );
    if (!lowest || value < lowest.value) lowest = { value, sample };
    const threshold = sample.large ? 3 : 4.5;
    if (value < threshold) failures.push({ value: Number(value.toFixed(2)), threshold, ...sample });
  }

  console.log(
    `${theme}: ${samples.length} text samples, lowest ${lowest.value.toFixed(2)}:1 (${lowest.sample.selector} "${lowest.sample.text}")`,
  );
  if (failures.length > 0) {
    console.log(JSON.stringify(failures, null, 2));
    process.exitCode = 1;
  } else {
    console.log(`${theme}: all samples meet WCAG AA`);
  }
  await page.close();
}

await browser.close();
