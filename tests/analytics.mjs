import assert from "node:assert/strict";
import { chromium } from "playwright";

// Run against the parent's already-built server; this file never builds or
// enables analytics. TEST_ANALYTICS_ENABLED must match that server's build.
// Default run: node tests/analytics.mjs (also checks accepted storage stays inert).
// Enabled build: TEST_ANALYTICS_ENABLED=1 node tests/analytics.mjs.
// SDK responses and transmission below are emulated, NOT vendor integration or
// delivery verification. No request is allowed to reach an external origin.
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const enabled = process.env.TEST_ANALYTICS_ENABLED === "1";
const consentKey = "hzd-analytics-consent-v1";
const ga = "https://www.googletagmanager.com/gtag/js?id=G-9ZS7TJQH4G";
const clarity = "https://www.clarity.ms/tag/zukweh4q8c";
const origin = new URL(base).origin;
const browser = await chromium.launch({ executablePath: process.env.TEST_CHROMIUM });
const passed = [];
const pause = (page, ms = 800) => page.waitForTimeout(ms);

// A deliberately tiny GA runtime: consumes official Arguments-shaped commands,
// models automatic config pageviews, and records manual events locally only.
const gaRuntime = `(() => {
  const layer = window.dataLayer = window.dataLayer || [];
  const sent = window.__analyticsTransport = [];
  function consume(command) {
    const [kind, name, params] = Array.from(command);
    if (kind === "config" && params?.send_page_view !== false)
      sent.push(["page_view", { automatic: true }]);
    if (kind === "event") sent.push([name, params || {}]);
  }
  layer.forEach(consume);
  const original = layer.push;
  layer.push = function(...commands) {
    commands.forEach(consume);
    return original.apply(this, commands);
  };
})();`;

async function fixture(stored) {
  const context = await browser.newContext({
    reducedMotion: "reduce", serviceWorkers: "block",
  });
  const requests = [];
  const unexpected = [];
  const errors = [];
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (new URL(url).origin === origin) return route.continue();
    requests.push(url);
    if (url === ga) return route.fulfill({ contentType: "application/javascript", body: gaRuntime });
    if (url === clarity) return route.fulfill({ contentType: "application/javascript", body: "" });
    if (url.startsWith("https://www.google.com/maps/embed?"))
      return route.fulfill({ contentType: "text/html", body: "<p>Mock map</p>" });
    unexpected.push(url);
    return route.abort();
  });
  await context.addInitScript(({ key, value, origin }) => {
    if (location.origin !== origin) return;
    // Seed once: a withdrawal/reload must not restore accepted consent.
    if (!sessionStorage.getItem("__analyticsTestSeeded")) {
      if (value !== undefined) localStorage.setItem(key, value);
      sessionStorage.setItem("__analyticsTestSeeded", "1");
    }
    window.__opened = [];
    window.open = (...args) => { window.__opened.push(args); return null; };
    // Prevent real external navigation, without preventing React click handlers.
    window.addEventListener("click", (event) => {
      const link = event.target.closest?.("a");
      if (link && /^(https?:|tel:)/.test(link.getAttribute("href") || "") &&
          new URL(link.href).origin !== location.origin) event.preventDefault();
    });
  }, { key: consentKey, value: stored, origin });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(10_000);
  return { context, page, requests, unexpected, errors };
}

async function snapshot(page) {
  return page.evaluate(() => ({
    commands: (window.dataLayer || []).map((command) => Array.from(command)),
    clarity: (window.clarity?.q || []).map((command) => Array.from(command)),
    sent: window.__analyticsTransport || [],
    scripts: [...document.scripts].map((script) => script.src)
      .filter((src) => /googletagmanager|clarity\.ms/.test(src)),
  }));
}

async function inert(f) {
  await pause(f.page);
  const data = await snapshot(f.page);
  assert.deepEqual(data.scripts, [], "No analytics script before consent / when disabled");
  assert.equal(data.commands.filter(([type]) => type === "event").length, 0);
  assert.deepEqual(data.sent, []);
  assert.equal(data.clarity.filter(([type]) => type === "event").length, 0);
  assert.deepEqual(f.requests.filter((url) => /googletagmanager|clarity\.ms|google-analytics/.test(url)), []);
}

function clean(f) {
  assert.deepEqual(f.unexpected, [], "Unexpected external requests (blocked, never transmitted)");
  assert.deepEqual(f.errors, [], "Browser runtime errors");
}

async function commercial(page) {
  assert.equal(await page.locator(".room-grid .room").count(), 3);
  await page.locator(".room-actions .button-primary").first().click();
  assert.equal(await page.locator("#quote-room").inputValue(), "queen");
  await page.locator(".room-actions .button-outline").first().click();
  await page.locator("dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".package-options button").last().click();
  await page.locator(".faq-list summary").last().click();
  assert.equal(await page.locator(".faq-list details").last().getAttribute("open"), "");
}

const labels = {
  es: { accept: "Aceptar analítica", reject: "Rechazar analítica", withdraw: "Retirar consentimiento", preferences: "Preferencias de privacidad" },
  en: { accept: "Accept analytics", reject: "Reject analytics", withdraw: "Withdraw consent", preferences: "Privacy preferences" },
};
async function choose(page, locale, choice, dialog = false) {
  const controls = page.locator(dialog ? "#privacy-preferences" : ".privacy-banner");
  await controls.getByRole("button", { name: labels[locale][choice], exact: true }).click();
}
async function preferences(page, locale) {
  await page.locator("footer").getByRole("button", { name: labels[locale].preferences, exact: true }).click();
  await page.locator("#privacy-preferences").waitFor({ state: "visible" });
}
const eventNames = [
  "whatsapp_click", "phone_click", "directions_click", "room_selected",
  "room_gallery_open", "package_selected", "quote_calculated", "booking_click",
  "review_click", "language_change",
];
// Explicit safe dimensions only: no full href, message, dates, pet or free text.
const allowed = new Set([
  "page_location", "page_referrer", "send_to", "language", "source_section",
  "room_id", "package_id", "guest_count", "nights", "estimated_value", "currency",
]);
function safePayloads(data, dates) {
  for (const [name, payload] of data.sent) {
    assert.ok(name === "page_view" || eventNames.includes(name), `Unexpected event ${name}`);
    for (const [key, value] of Object.entries(payload)) {
      assert.ok(allowed.has(key), `Non-allowlisted dimension ${name}.${key}`);
      assert.ok(["string", "number", "boolean"].includes(typeof value), `Non-scalar ${key}`);
      const text = String(value);
      assert.doesNotMatch(text, /[?@]|57321|wa\.me|Mascota|Pet:|sensitive-test|email=/i);
      for (const date of dates) assert.ok(!text.includes(date), `Exact date leaked in ${key}`);
    }
  }
}

try {
  if (!enabled) {
    for (const stored of [undefined, "rejected", "accepted"]) {
      const f = await fixture(stored);
      try {
        await f.page.goto(`${base}/es?email=sensitive-test%40example.invalid`);
        await inert(f);
        await commercial(f.page);
        await f.page.locator(".site-header .languages a").filter({ hasText: "EN" }).click();
        await f.page.waitForURL(`${base}/en`);
        await inert(f);
        clean(f);
        passed.push(`disabled: ${stored ?? "unset"} storage, UX + locale`);
      } finally { await f.context.close(); }
    }
  } else {
    // Isolated documents prove no event backlog or SDK request at t=0 or after
    // batches of commercial clicks. Rejection is persistent across reload.
    for (const locale of ["es", "en"]) {
      const f = await fixture();
      try {
        await f.page.goto(`${base}/${locale}`);
        await inert(f);
        await commercial(f.page);
        await inert(f);
        await choose(f.page, locale, "reject");
        assert.equal(await f.page.evaluate((key) => localStorage.getItem(key), consentKey), "rejected");
        await f.page.reload();
        await inert(f);
        await preferences(f.page, locale);
        await f.page.keyboard.press("Escape");
        await f.page.locator("#privacy-preferences").waitFor({ state: "hidden" });
        const opener = f.page.locator("footer").getByRole("button", { name: labels[locale].preferences, exact: true });
        assert.equal(await opener.evaluate((button) => button === document.activeElement), true);
        await preferences(f.page, locale);
        await choose(f.page, locale, "reject", true);
        await inert(f);
        clean(f);
        passed.push(`${locale}: t=0/click batch/rejection/reopen/reload`);
      } finally { await f.context.close(); }
    }

    const tainted = await fixture("accepted");
    try {
      await tainted.page.goto(`${base}/es?email=sensitive-test%40example.invalid#sensitive-test`);
      await inert(tainted);
      await commercial(tainted.page);
      await inert(tainted);
      clean(tainted);
      passed.push("URL with user-supplied query/fragment: no analytics despite stored acceptance");
    } finally { await tainted.context.close(); }

    const externalReferrer = await fixture("accepted");
    try {
      await externalReferrer.page.addInitScript(() => {
        Object.defineProperty(document, "referrer", { get: () => "https://example.invalid/profile/sensitive-test" });
      });
      await externalReferrer.page.goto(`${base}/en`);
      await inert(externalReferrer);
      clean(externalReferrer);
      passed.push("External referrer with an arbitrary path: no vendor SDK");
    } finally { await externalReferrer.context.close(); }

    const f = await fixture();
    try {
      const { page } = f;
      await page.goto(`${base}/es`);
      await inert(f);
      await choose(page, "es", "accept");
      await page.waitForFunction(() => window.__analyticsTransport?.some(([name]) => name === "page_view"));
      await pause(page);
      let data = await snapshot(page);
      assert.equal(f.requests.filter((url) => url === ga).length, 1);
      assert.equal(f.requests.filter((url) => url === clarity).length, 1);
      assert.equal(data.sent.filter(([name]) => name === "page_view").length, 1);
      assert.equal(data.commands.filter(([kind, name]) => kind === "event" && name === "page_view").length, 1,
        "Initial pageview must be explicit, not GA's implicit config pageview");
      const config = data.commands.find(([kind, id]) => kind === "config" && id === "G-9ZS7TJQH4G");
      assert.equal(config?.[2]?.send_page_view, false);
      for (const phase of ["default", "update"]) {
        const entry = data.commands.find(([kind, action]) => kind === "consent" && action === phase);
        assert.ok(entry, `Missing consent ${phase}`);
        for (const key of ["ad_storage", "ad_user_data", "ad_personalization"])
          assert.equal(entry[2][key], "denied", `${phase} ${key}`);
        assert.equal(entry[2].analytics_storage, phase === "default" ? "denied" : "granted");
      }
      assert.ok(data.clarity.some(([kind, value]) => kind === "consentv2" &&
        value?.analytics_Storage === "granted" && value?.ad_Storage === "denied"),
      "Clarity consent v2 must grant analytics only");
      const firstEvent = data.commands.findIndex(([kind]) => kind === "event");
      const grant = data.commands.findIndex(([kind, phase]) => kind === "consent" && phase === "update");
      assert.ok(grant < firstEvent, "Consent update must precede event dispatch");
      await commercial(page);
      await page.locator('a[href^="https://wa.me"]').first().click();
      await page.locator('#contacto a[href="tel:+573214329863"]').first().click();
      await page.locator("#ubicacion a[target='_blank']").click();
      await page.locator("#resenas a").click();

      const start = new Date(Date.now() + 86_400_000 * 10);
      const day = (offset) => new Date(+start + offset * 86_400_000).toISOString().slice(0, 10);
      const dates = [day(0), day(2), day(3), day(5)];
      const quoteCount = async () => (await snapshot(page)).sent.filter(([name]) => name === "quote_calculated").length;
      const before = await quoteCount();
      await page.locator("#quote-arrival").fill(day(0));
      await page.locator("#quote-departure").fill(day(2));
      await page.locator("#quote-occupancy").selectOption("2");
      await page.locator("#quote-room").selectOption("double");
      await page.locator("#quote-packageId").selectOption("breakfast");
      await pause(page, 1_000);
      assert.equal(await quoteCount(), before + 1, "Rapid valid changes must debounce to one quote");
      await page.locator(".booking-pet input").check();
      await pause(page);
      assert.equal(await quoteCount(), before + 1, "Pet must not generate a quote event");
      await page.locator("#quote-arrival").fill(day(3));
      await page.locator("#quote-departure").fill(day(5));
      await pause(page);
      assert.equal(await quoteCount(), before + 1, "Same stay length with different exact dates must deduplicate");
      const book = page.locator(".booking-summary .booking-cta");
      const href = new URL(await book.getAttribute("href"), base);
      assert.equal(href.searchParams.has("text"), false, "Do not render quote text in href");
      await book.click();
      const opened = await page.evaluate(() => window.__opened);
      assert.ok(opened.some(([url]) => {
        const parsed = new URL(url);
        return parsed.origin === "https://wa.me" && parsed.pathname === "/573216704861" &&
          !!parsed.searchParams.get("text");
      }), "Quote click must open the composed message locally (window.open intercepted)");

      await page.locator(".site-header .languages a").filter({ hasText: "EN" }).click();
      await page.waitForURL(`${base}/en`);
      await pause(page);
      data = await snapshot(page);
      assert.equal(data.sent.filter(([name]) => name === "page_view").length, 2,
        "Exactly one manual pageview per SPA locale route");
      for (const event of eventNames)
        assert.ok(data.sent.some(([name]) => name === event), `Missing ${event}`);
      safePayloads(data, dates);
      assert.equal(f.requests.filter((url) => url === ga).length, 1, "No duplicate GA load on locale change");
      assert.equal(f.requests.filter((url) => url === clarity).length, 1, "No duplicate Clarity load");

      await preferences(page, "en");
      const navigation = page.waitForEvent("load");
      await choose(page, "en", "withdraw", true);
      await navigation;
      assert.equal(await page.evaluate((key) => localStorage.getItem(key), consentKey), "rejected");
      const analyticsRequests = () => f.requests.filter((url) => /googletagmanager|clarity\.ms|google-analytics/.test(url)).length;
      const afterWithdrawal = analyticsRequests();
      await inertAfterWithdrawal(f);
      await commercial(page);
      await pause(page);
      assert.equal(analyticsRequests(), afterWithdrawal, "No new analytics request after withdrawal");
      await preferences(page, "en");
      await choose(page, "en", "reject", true);
      clean(f);
      passed.push("enabled: consent v2, SDK dedup, manual pageviews, 10 events, payload privacy, withdrawal");
    } finally { await f.context.close(); }
  }
  console.log(`Analytics assertions passed (${enabled ? "opt-in build" : "disabled build"}):\n- ${passed.join("\n- ")}`);
  console.log("Scope: mocked SDK queues/transmission; no real analytics, Maps, WhatsApp or review request sent.");
} finally {
  await browser.close();
}

async function inertAfterWithdrawal(f) {
  await pause(f.page);
  const data = await snapshot(f.page);
  assert.deepEqual(data.scripts, []);
  assert.deepEqual(data.sent, []);
  assert.equal(data.commands.filter(([kind]) => kind === "event").length, 0);
}
