import { chromium } from "playwright-core";

const BASE = process.env.FALLBACK_BASE ?? "http://localhost:3101";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(error.message));

const checks = [];
function check(name, passed, detail = "") {
  checks.push({ name, passed: Boolean(passed), detail });
  console.log(`${passed ? "PASS" : "FAIL"} ${name}${detail ? ` :: ${detail}` : ""}`);
}

await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(800);

const api = await page.request.get(`${BASE}/api/github`);
const body = await api.json();
check("offline API returns the snapshot", body.status === "snapshot", body.status);
check(
  "offline snapshot keeps 138 contributions",
  body.stats?.contributions === 138,
  `${body.stats?.contributions}`,
);
check(
  "offline snapshot keeps the 15 day streak",
  body.streak?.longest === 15,
  `${body.streak?.longest}`,
);

const notice = page.locator("#github div[role='status'] p").first();
const noticeText = (await notice.textContent()) ?? "";
check("panel explains the snapshot", /offline for this check/i.test(noticeText), noticeText.trim());
check("retry action is present", (await page.getByRole("button", { name: "Retry" }).count()) === 1);
check(
  "contribution cells still render",
  (await page.locator("#github .contribution-cell").count()) > 300,
);
check("stats render from the snapshot", (await page.locator("#github dl dd").count()) >= 8);

await page.getByRole("button", { name: "Retry" }).click();
await page.waitForTimeout(600);
check(
  "retry keeps the notice while offline",
  /offline for this check/i.test((await notice.textContent()) ?? ""),
);
check("no console errors in the fallback state", errors.length === 0, errors.join(" | "));

await page.locator("#github").scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: ".evidence/github-fallback.png" });
await browser.close();

const failed = checks.filter((item) => !item.passed);
console.log(`\n${checks.length - failed.length}/${checks.length} fallback checks passed`);
if (failed.length > 0) process.exitCode = 1;
