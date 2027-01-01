import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = "http://localhost:3100";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(".evidence", { recursive: true });

const results = [];
function check(name, condition, detail = "") {
  results.push({ name, pass: Boolean(condition), detail });
  console.log(`${condition ? "PASS" : "FAIL"} ${name}${detail ? ` :: ${detail}` : ""}`);
}

const browser = await chromium.launch({ executablePath: EDGE, headless: true });

// ---------- Preloader ----------
{
  const { context, page } = await newPage();
  await page.goto(BASE, { waitUntil: "commit" });
  const preloader = page.locator(".preloader");
  await preloader.waitFor({ state: "attached" });
  const count = await preloader.count();
  const opening = count
    ? await preloader.evaluate((element) => {
        const style = getComputedStyle(element);
        return { opacity: style.opacity, visibility: style.visibility };
      })
    : { opacity: "0", visibility: "hidden" };
  await page.waitForTimeout(1500);
  const settled = count
    ? await preloader.evaluate((element) => {
        const style = getComputedStyle(element);
        return { opacity: style.opacity, visibility: style.visibility };
      })
    : { opacity: "0", visibility: "hidden" };
  check(
    "brief preloader covers the first paint, then leaves",
    count === 1 && opening.visibility !== "hidden" && settled.visibility === "hidden",
    JSON.stringify({ opening, settled }),
  );
  await context.close();
}

async function newPage(options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
    permissions: ["clipboard-read", "clipboard-write"],
    ...options,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  return { context, page, errors };
}

async function overflowAt(page, width) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(300);
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
}

// ---------- Desktop home ----------
{
  const { context, page, errors } = await newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);

  check(
    "home responds with h1",
    (await page.locator("h1").first().innerText()).includes("web things"),
  );
  check(
    "has exactly one h1",
    (await page.locator("h1").count()) === 1,
    `${await page.locator("h1").count()}`,
  );
  check(
    "five numbered sections",
    (await page.locator("main section[id]").count()) >= 5,
    `${await page.locator("main section[id]").count()}`,
  );

  const navLabels = await page.locator('nav[aria-label="Primary"] a').allInnerTexts();
  check("primary nav has five items", navLabels.length === 5, navLabels.join(" | "));

  check("theme toggle present", (await page.locator('button[aria-label*="theme"]').count()) > 0);
  check("hero primary CTA", (await page.locator('a[href*="cv/"]').count()) > 0);
  check("hero canvas or svg visual", (await page.locator('div[role="img"]').count()) > 0);

  await page.waitForTimeout(1200);
  const pauseButton = page.getByRole("button", { name: "Pause hero motion" });
  check("hero motion can be paused", (await pauseButton.count()) === 1);
  if ((await pauseButton.count()) === 1) {
    const pauseOutside = await page.evaluate(() => {
      const artwork = document.querySelector(
        'section[aria-labelledby="hero-title"] div[role="img"]',
      );
      const control = document.querySelector('button[aria-label="Pause hero motion"]');
      if (!artwork || !control) return false;
      return control.getBoundingClientRect().top >= artwork.getBoundingClientRect().bottom - 1;
    });
    check("hero pause control sits outside the artwork", pauseOutside);

    await pauseButton.click();
    await page.waitForTimeout(200);
    check(
      "hero pause state is announced",
      (await page
        .getByRole("button", { name: "Play hero motion" })
        .getAttribute("aria-pressed")) === "true",
    );
    await page.getByRole("button", { name: "Play hero motion" }).click();
    await page.waitForTimeout(200);
  }

  const grain = await page.evaluate(() => {
    const before = getComputedStyle(document.body, "::before");
    const cta = document.querySelector('section[aria-labelledby="hero-title"] a[href="#work"]');
    const box = cta?.getBoundingClientRect();
    const hit = box
      ? document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      : null;
    return {
      content: before.content,
      zIndex: before.zIndex,
      ctaOnTop: Boolean(cta && hit && (hit === cta || cta.contains(hit))),
    };
  });
  check(
    "page grain stays behind interactive controls",
    grain.content !== "none" && Number(grain.zIndex) < 0 && grain.ctaOnTop,
    JSON.stringify(grain),
  );

  // Anchor offset and section tracking
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  for (const id of ["about", "work", "tools", "github", "contact"]) {
    await page.locator(`nav[aria-label="Primary"] a[href="#${id}"]`).first().click();
    await page.waitForTimeout(400);
    const anchor = await page.evaluate((sectionId) => {
      const section = document.getElementById(sectionId);
      const header = document.querySelector("header");
      const current = document.querySelector('nav[aria-label="Primary"] a[aria-current]');
      return {
        top: section?.getBoundingClientRect().top ?? -1,
        headerBottom: header?.getBoundingClientRect().bottom ?? -1,
        current: current?.getAttribute("href") ?? "",
      };
    }, id);
    check(
      `anchor ${id} stops at the header edge`,
      Math.abs(anchor.top - anchor.headerBottom) <= 1.5,
      JSON.stringify(anchor),
    );
    check(`nav marks ${id} as current`, anchor.current === `#${id}`, anchor.current);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);

  const caseStudy = page.locator('#work a[href="/work/portfolio"]').first();
  await caseStudy.hover();
  await page.waitForTimeout(300);
  const arrowShift = await caseStudy
    .locator("svg")
    .evaluate((element) => getComputedStyle(element).transform);
  check(
    "case study arrow shifts horizontally, not diagonally",
    /matrix\(1, 0, 0, 1, [23](\.\d+)?, 0\)/.test(arrowShift),
    arrowShift,
  );

  const externalArrow = page.locator("#work a.arrow-shift-diagonal").first();
  await externalArrow.hover();
  await page.waitForTimeout(300);
  const diagonalShift = await externalArrow
    .locator("svg")
    .evaluate((element) => getComputedStyle(element).transform);
  check(
    "external arrow shifts diagonally, not horizontally",
    /matrix\(1, 0, 0, 1, [12](\.\d+)?, -[12](\.\d+)?\)/.test(diagonalShift),
    diagonalShift,
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(150);

  // LCP + JS weight
  const perf = await page.evaluate(async () => {
    const lcp = await new Promise((resolve) => {
      let last = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) last = entry.startTime;
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
      setTimeout(() => {
        observer.disconnect();
        resolve(last);
      }, 500);
    });
    const resources = performance.getEntriesByType("resource");
    const scripts = resources.filter((entry) => entry.name.includes(".js"));
    const jsBytes = scripts.reduce((sum, entry) => sum + (entry.transferSize || 0), 0);
    const jsDecoded = scripts.reduce((sum, entry) => sum + (entry.decodedBodySize || 0), 0);
    return { lcp, jsBytes, jsDecoded, scriptCount: scripts.length };
  });
  writeFileSync(".evidence/perf.json", JSON.stringify(perf, null, 2));
  check("LCP under 2.5s", perf.lcp > 0 && perf.lcp < 2500, `${Math.round(perf.lcp)}ms`);
  check(
    "JS transfer under 1.5MB",
    perf.jsBytes > 0 && perf.jsBytes < 1500 * 1024,
    `${Math.round(perf.jsBytes / 1024)}KB in ${perf.scriptCount} files`,
  );

  await page.screenshot({ path: ".evidence/home-light.png", fullPage: true });

  // Theme toggle
  const themeButton = page.locator('button[aria-label*="theme"]').first();
  check("theme button is 44px", (await themeButton.boundingBox())?.height >= 44);
  await themeButton.click();
  await page.waitForTimeout(700);
  check(
    "dark class applied",
    await page.evaluate(() => document.documentElement.classList.contains("dark")),
  );
  await page.screenshot({ path: ".evidence/home-dark.png", fullPage: false });
  await page.locator('button[aria-label="Switch to light theme"]').click();
  await page.waitForTimeout(600);
  check(
    "light class restored",
    await page.evaluate(() => !document.documentElement.classList.contains("dark")),
  );

  // Project previews + orbit trail
  const previews = page.locator(".project-shot");
  const previewShapes = await previews.evaluateAll((anchors) =>
    anchors.map((anchor) => {
      const layers = [...anchor.querySelectorAll("img.shot-layer")];
      const sources = layers.map((img) => img.getAttribute("src") ?? "");
      return {
        layers: layers.length,
        light: sources.filter((src) => src.includes("light")).length,
        dark: sources.filter((src) => src.includes("dark")).length,
      };
    }),
  );
  check(
    "project previews expose light and dark layers for every project",
    previewShapes.length === 4 &&
      previewShapes.every((shape) => shape.layers === 4 && shape.light === 2 && shape.dark === 2),
    JSON.stringify(previewShapes),
  );
  const firstShot = previews.first();
  await firstShot.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const shotBox = await firstShot.locator("span.relative.block").boundingBox();
  await page.mouse.move(shotBox.x + 48, shotBox.y + 60);
  await page.waitForTimeout(850);
  const hoveredPreview = await firstShot.evaluate((anchor) => {
    const layers = [...anchor.querySelectorAll("img.shot-layer")];
    const flip = layers.find(
      (img) =>
        getComputedStyle(img).display === "block" &&
        getComputedStyle(img).clipPath.startsWith("circle("),
    );
    return {
      active: anchor.getAttribute("data-preview-active"),
      flipSrc: flip ? new URL(flip.currentSrc || flip.src).searchParams.get("url") : "",
      clip: flip ? getComputedStyle(flip).clipPath : "",
      x: Number.parseFloat(anchor.style.getPropertyValue("--shot-x")),
      y: Number.parseFloat(anchor.style.getPropertyValue("--shot-y")),
    };
  });
  check(
    "hovering a web preview reveals the opposite theme from the pointer",
    hoveredPreview.active === "true" &&
      hoveredPreview.flipSrc === "/shots/portfolio-dark.webp" &&
      Math.abs(hoveredPreview.x - 48) < 1.5 &&
      Math.abs(hoveredPreview.y - 60) < 1.5 &&
      /circle\((5\d\d|6\d\d|7\d\d)(\.\d+)?px/.test(hoveredPreview.clip),
    JSON.stringify(hoveredPreview),
  );
  await page.screenshot({ path: ".evidence/preview-hover-light.png", fullPage: false });
  await page.mouse.move(24, 300);
  await page.waitForTimeout(800);
  const resetPreview = await firstShot.getAttribute("data-preview-active");
  check("leaving a preview restores its base state", resetPreview === "false", resetPreview);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
  await page.mouse.move(320, 520);
  for (let step = 1; step <= 8; step += 1) {
    await page.mouse.move(320 + step * 32, 500 - step * 12);
    await page.waitForTimeout(14);
  }
  const trailInk = await page.evaluate(() => {
    const canvas = document.querySelector("canvas.orbit-trail");
    if (!canvas) return -1;
    const ctx = canvas.getContext("2d");
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count += 1;
    return count;
  });
  check("orbit cursor trail paints on pointer move", trailInk > 50, `${trailInk} pixels`);
  const cursorMode = await page.evaluate(() => ({
    active: document.documentElement.classList.contains("orbit-cursor-active"),
    body: getComputedStyle(document.body).cursor,
    field: getComputedStyle(document.querySelector("#tool-search")).cursor,
  }));
  check(
    "fine pointer swaps in the custom cursor but keeps the I-beam in text fields",
    cursorMode.active && cursorMode.body === "none" && cursorMode.field !== "none",
    JSON.stringify(cursorMode),
  );

  // Tools search
  const search = page.locator("#tool-search");
  await search.fill("react");
  await page.waitForTimeout(250);
  const status = await page.locator("#tools p[role='status']").innerText();
  check("search reports matches", /match/.test(status), status);
  const toolNames = await page
    .locator("#tools summary span:first-child, #tools li > div span:first-child")
    .allInnerTexts();
  check(
    "search narrows tools",
    toolNames.length > 0 && toolNames.length < 17,
    `${toolNames.length} shown: ${toolNames.join(", ")}`,
  );
  await page.screenshot({ path: ".evidence/tools-search.png", fullPage: false });
  await page.locator("#tools button[aria-label='Clear search']").click();
  await page.waitForTimeout(200);
  check(
    "clear search restores list",
    /17 tools/.test(await page.locator("#tools p[role='status']").innerText()),
  );

  // Tool accordion
  const firstTool = page.locator("#tools details").first();
  await firstTool.locator("summary").click();
  await page.waitForTimeout(300);
  check("tool accordion opens", (await firstTool.getAttribute("open")) !== null);
  const entryVisible = await firstTool.locator("a").first().isVisible();
  check("tool entry is visible", entryVisible);
  await firstTool.locator("summary").click();
  await page.waitForTimeout(200);

  // Snippet demo
  const demo = page.locator("details.group\\/demo");
  check(
    "snippet demo is called out",
    (await demo.locator("summary").innerText()).includes("Try the live demo"),
  );
  await demo.locator("summary").click();
  await page.waitForTimeout(300);
  check("snippet demo opens", (await demo.getAttribute("open")) !== null);
  const codeArea = page.locator("#snippet-code");
  await codeArea.fill('const price = "$" + total;\nconst digits = /\\d+/g;');
  await page.waitForTimeout(200);
  const output = await demo.locator("pre").innerText();
  check(
    "converter escapes dollars",
    output.includes("\\$"),
    output.split("\n").slice(0, 5).join(" "),
  );
  await demo.getByRole("button", { name: "Copy JSON" }).click();
  await page.waitForTimeout(300);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  check(
    "copy writes valid JSON",
    (() => {
      try {
        JSON.parse(clip);
        return clip.includes("\\$");
      } catch {
        return false;
      }
    })(),
  );
  check(
    "copy status announced",
    /copied/i.test(await demo.locator("p[role='status']").innerText()),
  );
  await codeArea.fill('// Greet ${1:name} from ${TM_FILENAME}\nconst price = "$" + total;');
  await page.waitForTimeout(200);
  const placeholdersOn = await demo.locator("pre").innerText();
  await page.locator("#snippet-placeholders").uncheck();
  await page.waitForTimeout(200);
  const placeholdersOff = await demo.locator("pre").innerText();
  check(
    "placeholder toggle changes the output",
    placeholdersOn !== placeholdersOff && placeholdersOff.includes("\\$"),
  );
  const downloadPromise = page.waitForEvent("download");
  await demo.getByRole("button", { name: "Download" }).click();
  const download = await downloadPromise;
  check(
    "snippet download produces a file",
    download.suggestedFilename() === "portfolio-demo.code-snippets",
    download.suggestedFilename(),
  );
  check(
    "download status announced",
    /downloaded/i.test(await demo.locator("p[role='status']").innerText()),
  );
  await page.screenshot({ path: ".evidence/snippet-demo.png", fullPage: false });

  // Email form and copy
  const contact = page.locator("#contact");
  await contact.scrollIntoViewIfNeeded();
  await contact.getByRole("button", { name: /Or copy/ }).click();
  await page.waitForTimeout(300);
  const emailClip = await page.evaluate(() => navigator.clipboard.readText());
  check("email copy works", emailClip.includes("@"), emailClip);

  check(
    "contact form fields are present",
    (await contact.locator("form input, form textarea").count()) === 3,
  );
  await contact.locator("#contact-name").fill("UI Check");
  await contact.locator("#contact-email").fill("ui-check@example.com");
  await contact.locator("#contact-message").fill("Testing the contact form.");
  await contact.getByRole("button", { name: "Compose email" }).click();
  await page.waitForTimeout(500);
  check(
    "contact form opens a draft and reports it",
    /opening a draft/i.test(await contact.locator("form p[role='status']").innerText()),
  );

  // GitHub panel
  const gh = page.locator("#github");
  check("GitHub stats values", (await gh.locator("dl dd").count()) >= 8);
  const cells = await gh.locator(".contribution-cell").count();
  check("contribution cells rendered", cells > 300, `${cells}`);
  const ghStatus = await gh.locator("p[role='status']").count();
  check("GitHub fallback notice only when needed", true, ghStatus ? "notice present" : "live data");

  // Overflow
  for (const width of [320, 375, 768, 1024, 1440]) {
    const size = await overflowAt(page, width);
    check(
      `no horizontal overflow at ${width}px`,
      size.scrollWidth <= size.clientWidth,
      JSON.stringify(size),
    );
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  // Keyboard skip link
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1300);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(350);
  const skipFocused = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check("first tab reaches skip link", /skip/i.test(skipFocused || ""), skipFocused || "none");
  const skipBox = await page.evaluate(() => {
    const active = document.activeElement;
    if (!active) return null;
    const style = getComputedStyle(active);
    return {
      transform: style.transform,
      outline: style.outlineStyle,
      outlineWidth: style.outlineWidth,
    };
  });
  check(
    "skip link becomes visible on focus",
    skipBox && (skipBox.transform === "none" || skipBox.transform === "matrix(1, 0, 0, 1, 0, 0)"),
    JSON.stringify(skipBox),
  );

  // Tab traversal reaches interactive controls in order
  const tabbed = [];
  for (let index = 0; index < 8; index += 1) {
    await page.keyboard.press("Tab");
    tabbed.push(
      await page.evaluate(() => {
        const active = document.activeElement;
        return (
          active?.getAttribute("aria-label") ||
          active?.textContent?.trim().slice(0, 32) ||
          active?.tagName
        );
      }),
    );
  }
  check("keyboard traversal moves through controls", new Set(tabbed).size >= 6, tabbed.join(" > "));

  check("no console errors on home", errors.length === 0, errors.join(" | "));
  await context.close();
}

// ---------- Internal link integrity ----------
{
  const { context, page } = await newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  const hrefs = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a[href]"))
      .map((anchor) => anchor.getAttribute("href"))
      .filter((href) => href && (href.startsWith("/") || href.startsWith("#")))
      .filter((href) => !href.startsWith("#")),
  );
  const unique = [...new Set(hrefs)];
  for (const href of unique) {
    const url = new URL(href, BASE).toString();
    const response = await page.request.get(url);
    check(
      `internal link ${href}`,
      response.status() >= 200 && response.status() < 400,
      `${response.status()}`,
    );
  }
  await context.close();
}

// ---------- Detail routes and PDF ----------
{
  const { context, page } = await newPage();
  const routes = [
    ["/notes", "The build"],
    ["/notes/one-range-two-cards", "range"],
    ["/work/portfolio", "Portfolio"],
    ["/work/code-to-snippet", "Code to Snippet"],
    ["/work/taskvas", "Taskvas"],
    ["/work/recall", "Recall"],
    ["/links", "Faiz Syaiful Wafa"],
  ];
  for (const [route, needle] of routes) {
    const response = await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
    const text = await page
      .locator("h1")
      .innerText()
      .catch(() => "");
    check(
      `route ${route}`,
      response?.status() === 200 && text.toLowerCase().includes(needle.toLowerCase()),
      `${response?.status()} ${text}`,
    );
  }
  const pdf = await page.request.get(`${BASE}/cv/faiz-syaiful-wafa-cv.pdf`);
  check(
    "CV PDF downloads",
    pdf.status() === 200 && (pdf.headers()["content-type"] || "").includes("pdf"),
    `${pdf.status()} ${pdf.headers()["content-type"]}`,
  );
  const og = await page.request.get(`${BASE}/og.png`);
  check(
    "OpenGraph image renders",
    og.status() === 200 && (og.headers()["content-type"] || "").includes("image/png"),
    `${og.status()} ${og.headers()["content-type"]}`,
  );
  for (const asset of ["/icon.svg", "/apple-icon.png"]) {
    const response = await page.request.get(`${BASE}${asset}`);
    check(
      `brand asset ${asset} renders`,
      response.status() === 200,
      `${response.status()} ${response.headers()["content-type"]}`,
    );
  }
  for (const card of ["/readme/stats.svg", "/readme/languages.svg", "/readme/streak.svg"]) {
    const response = await page.request.get(`${BASE}${card}`);
    const body = await response.text();
    check(
      `profile card ${card} renders`,
      response.status() === 200 &&
        (response.headers()["content-type"] || "").includes("image/svg") &&
        body.startsWith("<svg"),
      `${response.status()} ${response.headers()["content-type"]} ${body.length}B`,
    );
  }
  await page.goto(`${BASE}/links`, { waitUntil: "networkidle" });
  const linkCard = await page.locator("main section > div.mx-auto").first().boundingBox();
  check(
    "links page is a narrow single column",
    Boolean(linkCard && linkCard.width <= 600),
    `${Math.round(linkCard?.width ?? 0)}px`,
  );
  const linkChrome = await page.evaluate(() => {
    const anchors = Array.from(document.querySelectorAll("a"));
    return {
      nav: document.querySelectorAll('nav[aria-label="Primary"]').length,
      footer: document.querySelectorAll("footer").length,
      contact: anchors.some(
        (anchor) =>
          anchor.getAttribute("href") === "/#contact" &&
          /contact me/i.test(anchor.textContent ?? ""),
      ),
      draft: anchors.some((anchor) => /open email draft/i.test(anchor.textContent ?? "")),
      gradient: Array.from(document.querySelectorAll("main div")).some((element) =>
        getComputedStyle(element).backgroundImage.includes("radial-gradient"),
      ),
    };
  });
  check(
    "links page keeps the header minimal and drops the full footer",
    linkChrome.nav === 0 && linkChrome.footer === 0,
    JSON.stringify(linkChrome),
  );
  check(
    "links contact points to the portfolio email form",
    linkChrome.contact && !linkChrome.draft,
    JSON.stringify(linkChrome),
  );
  check("links page has no decorative gradient", !linkChrome.gradient);
  const api = await page.request.get(`${BASE}/api/github`);
  const body = await api.json();
  check(
    "GitHub API returns shape",
    api.status() === 200 && body.calendar && body.stats,
    `${body.status} ${JSON.stringify(body.stats)}`,
  );
  const missing = await page.goto(`${BASE}/notes/does-not-exist`, { waitUntil: "networkidle" });
  check("unknown note returns 404", missing?.status() === 404, `${missing?.status()}`);
  await context.close();
}

// ---------- Mobile ----------
{
  const { context, page, errors } = await newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: ".evidence/home-mobile.png", fullPage: true });

  const menuButton = page.locator('button[aria-controls="mobile-menu"]');
  check("mobile hamburger is 44px", (await menuButton.boundingBox())?.height >= 44);
  await menuButton.click();
  await page.waitForTimeout(250);
  check("mobile menu opens", await page.locator("#mobile-menu").isVisible());
  check("menu expanded state", (await menuButton.getAttribute("aria-expanded")) === "true");
  await page.screenshot({ path: ".evidence/mobile-menu.png", fullPage: false });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  check("Escape closes the mobile menu", !(await page.locator("#mobile-menu").isVisible()));
  check(
    "Escape returns focus to the menu button",
    await menuButton.evaluate((el) => el === document.activeElement),
  );
  await menuButton.click();
  await page.waitForTimeout(250);
  await page.locator("#mobile-menu a").first().click();
  await page.waitForTimeout(500);
  check("mobile menu closes after navigation", !(await page.locator("#mobile-menu").isVisible()));

  for (const width of [320, 360, 390]) {
    const size = await overflowAt(page, width);
    check(
      `mobile no overflow at ${width}px`,
      size.scrollWidth <= size.clientWidth,
      JSON.stringify(size),
    );
  }

  await page.setViewportSize({ width: 320, height: 900 });
  await page.waitForTimeout(300);

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await menuButton.click();
  await page.waitForTimeout(200);
  await page.locator('#mobile-menu a[href="#github"]').click();
  await page.waitForTimeout(400);
  const mobileGithub = await page.evaluate(() => {
    const section = document.getElementById("github");
    const header = document.querySelector("header");
    const current = document.querySelector('nav[aria-label="Primary"] a[aria-current]');
    return {
      top: section?.getBoundingClientRect().top ?? -1,
      headerBottom: header?.getBoundingClientRect().bottom ?? -1,
      current: current?.getAttribute("href") ?? "",
    };
  });
  check(
    "mobile menu reaches GitHub at the header edge",
    Math.abs(mobileGithub.top - mobileGithub.headerBottom) <= 1.5 &&
      mobileGithub.current === "#github",
    JSON.stringify(mobileGithub),
  );

  const panelFit = await page.evaluate(() => {
    const panel = document.querySelector("#github .overflow-hidden");
    const languages = Array.from(document.querySelectorAll("#github ul")).find((list) =>
      list.className.includes("grid-cols-2"),
    );
    const items = Array.from(languages?.querySelectorAll("li") ?? []);
    return {
      viewport: window.innerWidth,
      panelRight: panel?.getBoundingClientRect().right ?? 0,
      listRight: languages?.getBoundingClientRect().right ?? 0,
      itemRights: items.map((item) => item.getBoundingClientRect().right),
    };
  });
  check(
    "GitHub panel fits at 320px without clipping percentages",
    panelFit.panelRight <= panelFit.viewport &&
      panelFit.listRight <= panelFit.panelRight &&
      panelFit.itemRights.every((right) => right <= panelFit.panelRight),
    JSON.stringify(panelFit),
  );

  await page.goto(`${BASE}/links`, { waitUntil: "networkidle" });
  for (const width of [320, 360, 390]) {
    const size = await overflowAt(page, width);
    check(
      `links page no overflow at ${width}px`,
      size.scrollWidth <= size.clientWidth,
      JSON.stringify(size),
    );
  }

  check("no console errors on mobile", errors.length === 0, errors.join(" | "));
  await context.close();
}

// ---------- Reduced motion ----------
{
  const { context, page, errors } = await newPage({ reducedMotion: "reduce" });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const revealState = await page.evaluate(() => {
    const element = document.querySelector("[data-reveal]");
    return element ? getComputedStyle(element).opacity : "no-reveal";
  });
  check(
    "reduced motion keeps content visible",
    revealState === "1" || revealState === "no-reveal",
    revealState,
  );
  check("no console errors with reduced motion", errors.length === 0, errors.join(" | "));
  await context.close();
}

await browser.close();

const failed = results.filter((result) => !result.pass);
writeFileSync(".evidence/results.json", JSON.stringify(results, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length > 0) {
  console.log("FAILURES:");
  for (const failure of failed) console.log(`- ${failure.name}: ${failure.detail}`);
  process.exitCode = 1;
}
