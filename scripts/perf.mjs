import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => {
  window.__cls = 0;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) window.__cls += entry.value;
    }
  }).observe({ type: "layout-shift", buffered: true });
});
await page.goto("http://localhost:3100", { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const resources = await page.evaluate(() =>
  performance
    .getEntriesByType("resource")
    .filter((entry) => entry.name.includes(".js"))
    .map((entry) => ({
      name: entry.name.replace(location.origin, ""),
      transfer: entry.transferSize,
      decoded: entry.decodedBodySize,
      start: Math.round(entry.startTime),
    }))
    .sort((a, b) => b.transfer - a.transfer),
);
console.log(JSON.stringify(resources, null, 2));
console.log(
  "total transfer KB",
  Math.round(resources.reduce((sum, item) => sum + item.transfer, 0) / 1024),
);
const initial = resources.filter((item) => item.start < 1000);
const deferred = resources.filter((item) => item.start >= 1000);
console.log(
  "initial transfer KB",
  Math.round(initial.reduce((sum, item) => sum + item.transfer, 0) / 1024),
);
console.log(
  "deferred transfer KB",
  Math.round(deferred.reduce((sum, item) => sum + item.transfer, 0) / 1024),
);
const vitals = await page.evaluate(
  () =>
    new Promise((resolve) => {
      let lcp = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) lcp = entry.startTime;
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
      setTimeout(() => {
        observer.disconnect();
        resolve({ lcp: Math.round(lcp), cls: window.__cls });
      }, 500);
    }),
);
console.log("LCP ms", vitals.lcp, "CLS", vitals.cls.toFixed(4));
await browser.close();
