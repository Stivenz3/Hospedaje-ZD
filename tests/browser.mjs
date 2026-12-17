import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const officialOrigin = "https://hospedaje-zd.vercel.app";
const deployedOrigin = process.env.TEST_NON_INDEXABLE === "1" ? undefined : process.env.TEST_SITE_ORIGIN ?? officialOrigin;
const mapsUrl = process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || "https://maps.app.goo.gl/ZB8d3oVMNxid4fW67";
const reviewUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || "https://g.page/r/CabnxlO7hqLJEAE/review";
const screenshotDir = process.env.TEST_SCREENSHOTS;
const browser = await chromium.launch({ executablePath: process.env.TEST_CHROMIUM });
const errors = [];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];

try {
  for (const locale of ["es", "en"]) {
    const page = await browser.newPage({ reducedMotion: "reduce", deviceScaleFactor: 1, hasTouch: true });
    await page.route("https://www.google.com/maps/embed?*", (route) =>
      route.fulfill({ contentType: "text/html", body: "<p>Map iframe test</p>" }));
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("response", (response) => {
      if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`);
    });
    const response = await page.goto(`${base}/${locale}`);
    assert.equal(response.status(), 200);
    assert.equal(await page.locator("html").getAttribute("lang"), locale === "es" ? "es-CO" : "en");
    assert.equal(await page.locator("h1").count(), 1);
    assert.match(await page.locator("h1").innerText(), locale === "es" ? /Tu descanso/ : /A good night’s rest/);
    assert.equal(await page.locator(".hero-photo img").getAttribute("fetchpriority"), "high");
    assert.equal(await page.locator("body").getAttribute("data-clarity-mask"), "true");
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert.equal(schema["@type"], "LodgingBusiness");
    assert.equal(schema.telephone, "+573214329863");
    assert.equal(schema.hasMap, mapsUrl);
    assert.equal(schema.containsPlace.length, 3);
    assert.equal(schema.checkoutTime, undefined);
    assert.equal(schema.checkinTime, undefined);
    assert.doesNotMatch(await page.locator(".faq-list").textContent(), /horario de (?:entrada|salida)|what time is check-out|12:00/i);
    assert.match(await page.locator(".faq-list").textContent(), locale === "es" ? /24 horas.*sujeto a disponibilidad/ : /24 hours.*subject to room availability/);
    const canonical = page.locator('link[rel="canonical"]');
    if (deployedOrigin) {
      assert.equal(await canonical.getAttribute("href"), `${deployedOrigin}/${locale}`);
      for (const [tag, path] of [["es-CO", "es"], ["en", "en"], ["x-default", "es"]]) {
        assert.equal(await page.locator(`link[hreflang="${tag}"]`).getAttribute("href"), `${deployedOrigin}/${path}`);
      }
      assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"), `${deployedOrigin}/branding/social.webp`);
    } else {
      assert.equal(await canonical.count(), 0);
      assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    }
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await page.evaluate(() => document.fonts.ready);
      const actual = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.equal(actual, width, `Overflow at ${width}px (${locale})`);
      const actions = await page.locator(".room-actions button").evaluateAll((buttons) =>
        buttons.map((button) => button.getBoundingClientRect().height));
      assert.equal(actions.length, 6);
      assert.ok(actions.every((height) => height >= 44), `Room action too small at ${width}px (${locale})`);
      if (screenshotDir && locale === "es" && [390, 1440].includes(width)) {
        await mkdir(screenshotDir, { recursive: true });
        await page.screenshot({ path: join(screenshotDir, `hospedaje-${width}.png`) });
        if (width === 1440) {
          await page.locator(".room-featured").screenshot({ path: join(screenshotDir, "queen-1440.png") });
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok(await page.locator(".hero-copy").evaluate((el) => parseFloat(getComputedStyle(el).animationDuration) < .001));

    const toggle = page.locator(".menu-toggle");
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Escape");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.equal(await toggle.evaluate((el) => el === document.activeElement), true);
    await toggle.click();
    await page.locator("#mobile-menu a[href='#habitaciones']").click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.equal(await page.locator("#habitaciones").evaluate((el) => el === document.activeElement), true);

    await page.locator(".room-photo").first().click();
    const dialog = page.locator("dialog[open]");
    await dialog.waitFor();
    assert.equal(await dialog.locator(".lightbox-close").evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press("ArrowLeft");
    assert.match(await dialog.locator(".lightbox-controls p").innerText(), /5 \/ 5/);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await page.locator(".room-photo").first().evaluate((el) => el === document.activeElement), true);
    assert.equal(await page.locator("#galeria, a[href='#galeria']").count(), 0);
    assert.deepEqual(await page.locator(".hero-copy .button-row a").evaluateAll((links) => links.map((a) => a.hash)),
      ["#cotizador", "#habitaciones"]);
    const cards = page.locator(".room-grid .room");
    for (const [i, id, count] of [[0, "queen", 5], [1, "double", 4], [2, "twin", 4]]) {
      const photos = cards.nth(i).locator(".room-actions .button-outline");
      assert.equal(await photos.innerText(), locale === "es" ? "Ver fotografías" : "View photos");
      if (i === 0) await photos.press("Enter");
      else await photos.tap();
      await dialog.waitFor();
      assert.equal(await dialog.getAttribute("id"), `room-photos-${id}`);
      assert.equal(await page.locator("dialog[open]").count(), 1);
      assert.match(await dialog.locator(".lightbox-controls p").innerText(), new RegExp(`1 / ${count}`));
      if (i === 2) {
        await dialog.locator("figure").evaluate((figure) => {
          const start = new Touch({ identifier: 1, target: figure, clientX: 240, clientY: 350 });
          const end = new Touch({ identifier: 1, target: figure, clientX: 120, clientY: 355 });
          figure.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [start] }));
          figure.dispatchEvent(new TouchEvent("touchend", { bubbles: true, changedTouches: [end] }));
        });
      } else await dialog.locator(".lightbox-controls button").last().tap();
      assert.match(await dialog.locator(".lightbox-controls p").innerText(), new RegExp(`2 / ${count}`));
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("ArrowLeft");
      assert.match(await dialog.locator(".lightbox-controls p").innerText(), /baño|bathroom/i);
      await dialog.locator(".lightbox-close").tap();
      await dialog.waitFor({ state: "hidden" });
      assert.equal(await photos.evaluate((el) => el === document.activeElement), true);
    }
    await cards.first().locator(".room-actions .button-primary").tap();
    assert.equal(await page.locator("#quote-room").inputValue(), "queen");
    assert.match(await page.locator(".booking-summary").innerText(), /75[.,]000 COP/);
    await page.locator("#quote-room").selectOption("double");

    await page.locator("#packages-occupancy").selectOption("2");
    await page.locator(".package-options button").last().click();
    assert.match(await page.locator(".package-result").innerText(), /210[.,]000/);
    assert.equal(await page.locator(".booking-meals dd").first().innerText(), locale === "es" ? "$13.000" : "$13,000");
    const packageSelect = page.locator("#quote-packageId");
    const packageDetails = page.locator("#quote-package-details");
    const meals = locale === "es" ? ["sin comidas", "desayuno", "cena \\+ desayuno", "desayuno \\+ almuerzo \\+ cena"]
      : ["no meals", "breakfast", "dinner \\+ breakfast", "breakfast \\+ lunch \\+ dinner"];
    const descriptions = locale === "es" ? [/parqueadero/i, /desayuno por huésped/i, /día siguiente/i, /desayuno, almuerzo y cena/i]
      : [/parking/i, /breakfast for each guest/i, /next day/i, /breakfast, lunch and dinner/i];
    assert.equal(await packageSelect.getAttribute("aria-describedby"), "quote-package-details");
    for (const [i, id] of ["road", "breakfast", "dinner", "full"].entries()) {
      assert.match(await packageSelect.locator(`option[value="${id}"]`).textContent(), new RegExp(`— ${meals[i]}$`));
      await packageSelect.selectOption(id);
      assert.match(await packageDetails.innerText(), descriptions[i]);
    }
    await packageSelect.selectOption("road");
    assert.equal(await page.locator('a[href^="https://wa.me"]').count(), 2);
    await page.locator(".booking-form button[type=submit]").click();
    assert.equal(await page.locator("#quote-arrival").getAttribute("aria-invalid"), "true");
    const start = new Date(Date.now() + 86_400_000 * 7);
    const day = (offset) => new Date(+start + 86_400_000 * offset).toISOString().slice(0, 10);
    await page.locator("#quote-arrival").fill(day(0));
    await page.locator("#quote-departure").fill(day(0));
    await page.locator("#quote-departure").blur();
    assert.equal(await page.locator("#quote-departure").getAttribute("aria-invalid"), "true");
    await page.locator("#quote-departure").fill(day(2));
    await page.locator("#quote-occupancy").selectOption("2");
    await page.locator("#quote-room").selectOption("twin");
    assert.match(await page.locator(".booking-upsells").innerText(), /25[.,]000/);
    await page.locator(".booking-upsells button").last().click();
    assert.equal(await page.locator("#quote-room").inputValue(), "queen");
    await page.locator(".booking-upsells button").click();
    assert.equal(await page.locator("#quote-packageId").inputValue(), "breakfast");
    await page.locator('.booking-pet input').check();
    assert.match(await page.locator(".booking-total").innerText(), /292[.,]000 COP/);
    for (const [i, id, total] of [[1, "double", 222], [2, "twin", 242], [0, "queen", 292]]) {
      const card = cards.nth(i);
      const book = card.locator(".room-actions .button-primary");
      assert.equal(await book.innerText(), locale === "es" ? "Reservar habitación" : "Book room");
      if (i === 1) await book.press("Enter");
      else await book.tap();
      assert.equal(await page.locator("#quote-room").inputValue(), id);
      assert.equal(await page.locator(".quote-room-selection strong").innerText(), await card.locator("h3").innerText());
      assert.match(await page.locator(".booking-total").innerText(), new RegExp(`${total}[.,]000 COP`));
      assert.equal(await page.locator("#quote-occupancy").inputValue(), "2");
      assert.equal(await packageSelect.inputValue(), "breakfast");
      assert.equal(await page.locator("#quote-arrival").inputValue(), day(0));
      assert.equal(await page.locator("#quote-departure").inputValue(), day(2));
      assert.equal(await page.locator(".booking-pet input").isChecked(), true);
      assert.equal(await page.locator("#cotizador").evaluate((el) => {
        const top = el.getBoundingClientRect().top;
        return document.activeElement === el && top >= 0 && top < window.innerHeight / 2;
      }), true);
      assert.equal(await page.locator("dialog[open]").count(), 0);
    }
    if (screenshotDir && locale === "es") {
      await page.locator("#cotizador .booking-quote-grid").screenshot({ path: join(screenshotDir, "cotizador-390.png") });
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    const quoteLink = page.locator(".booking-summary a");
    assert.equal(await quoteLink.getAttribute("href"), "https://wa.me/573216704861");
    await page.evaluate(() => { window.open = (url) => { window.__openedQuote = url; return null; }; });
    await quoteLink.click();
    const inquiry = new URL(await page.evaluate(() => window.__openedQuote));
    assert.equal(await page.locator('a[href^="https://wa.me"]').count(), 3);
    assert.equal(inquiry.pathname, "/573216704861");
    assert.match(inquiry.searchParams.get("text"), locale === "es" ? /Queen Premium[\s\S]*Amanecer ZD[\s\S]*Mascota: Sí/ : /Premium Queen Room[\s\S]*ZD Bed & Breakfast[\s\S]*Pet: Yes/);
    const location = page.locator("#ubicacion");
    const map = location.locator("iframe");
    assert.equal(await map.getAttribute("loading"), "lazy");
    assert.match(await map.getAttribute("title"), /Hospedaje ZD.*Google Maps/);
    const embed = new URL(await map.getAttribute("src"));
    assert.equal(`${embed.origin}${embed.pathname}`, "https://www.google.com/maps/embed");
    assert.match(embed.searchParams.get("pb"), /0x8e58e51de2df8703:0xc9a286bb53c6e7a6.*Hospedaje ZD/);
    assert.equal(await location.locator("a").getAttribute("href"), mapsUrl);
    assert.match(await location.innerText(), locale === "es" ? /San Onofre–Cartagena.*Terpel.*mismo lado/ : /San Onofre toward Cartagena.*Terpel.*same side/);
    const vehicles = locale === "es" ? /motos, carros, camionetas y furgones pequeños/ : /motorcycles, cars, pickup trucks and small cargo vans/;
    assert.match(await location.locator(".location-list").innerText(), vehicles);
    assert.match(await page.locator("#servicios .parking").innerText(), vehicles);
    assert.match(await page.locator(".faq-list details p").nth(3).textContent(), vehicles);
    const reviews = page.locator("#resenas");
    assert.equal(await reviews.locator("a").getAttribute("href"), reviewUrl);
    assert.match(await reviews.locator("a").innerText(), locale === "es" ? /Escribir una reseña/ : /Write a Google review/);
    const contact = page.locator("#contacto address");
    const calls = contact.locator('a[href="tel:+573214329863"]');
    assert.equal(await calls.innerText(), "+57 321 432 9863");
    assert.match(await calls.locator("..").innerText(), locale === "es" ? /Solo llamadas/ : /Calls only/);
    assert.equal(await contact.locator(".whatsapp-number").innerText(), "+57 321 670 4861");
    assert.equal(await page.locator('a[href="tel:+573216704861"]').count(), 0);
    await page.locator(".faq-list summary").last().click();
    assert.equal(await page.locator(".faq-list details").last().getAttribute("open"), "");
    assert.ok(await page.locator("a[href='tel:+573214329863']").count());
    assert.deepEqual(await page.locator('a[href^="https://wa.me"]').evaluateAll((links) => links
      .filter((a) => new URL(a.href).pathname !== "/573216704861" || new URL(a.href).search)
      .map((a) => a.href)), []);
    assert.deepEqual(await page.locator('a[href^="#"]').evaluateAll((links) => links
      .map((a) => a.hash.slice(1)).filter((hash) => !document.getElementById(hash))), []);
    const images = page.locator("img:visible");
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((el) => el.decode());
      assert.ok(await img.evaluate((el) => el.naturalWidth > 0));
    }
    await page.locator(".site-header .languages a").filter({ hasText: locale === "es" ? "EN" : "ES" }).click();
    const other = locale === "es" ? "en" : "es";
    await page.waitForURL(`${base}/${other}`);
    await page.locator(`footer a[href="/${other}/privacidad"]`).click();
    await page.waitForURL(`${base}/${other}/privacidad`);
    assert.equal(await page.locator("h1").innerText(), other === "es" ? "Política de privacidad" : "Privacy policy");
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    await page.close();
  }
  const root = await fetch(`${base}/`, { redirect: "manual" });
  assert.equal(root.status, 308);
  assert.equal(root.headers.get("location"), "/es");
  assert.equal((await fetch(`${base}/fr`)).status, 404);
  const verificationFile = "googleb63cd35a82fd6ff7.html";
  const verification = await fetch(`${base}/${verificationFile}`, { redirect: "manual" });
  assert.equal(verification.status, 200);
  assert.equal(verification.headers.get("location"), null);
  assert.deepEqual(Buffer.from(await verification.arrayBuffer()), await readFile(new URL(`../public/${verificationFile}`, import.meta.url)));
  const robots = await fetch(`${base}/robots.txt`, { redirect: "manual" });
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /^Allow: \/$/m);
  const sitemap = await fetch(`${base}/sitemap.xml`, { redirect: "manual" });
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get("content-type"), /(?:application|text)\/xml\b/);
  const xml = await sitemap.text();
  if (deployedOrigin) {
    assert.ok(robotsText.includes(`${deployedOrigin}/sitemap.xml`));
    assert.ok(xml.includes(`<loc>${deployedOrigin}/es</loc>`));
    assert.ok(xml.includes(`<loc>${deployedOrigin}/en</loc>`));
    assert.ok(xml.includes('hreflang="x-default"'));
  } else {
    assert.ok(!robotsText.includes("Sitemap:"));
    assert.ok(xml.includes(`<loc>${officialOrigin}/es</loc>`));
    assert.ok(xml.includes(`<loc>${officialOrigin}/en</loc>`));
  }
  assert.deepEqual(errors, []);
  console.log(`Browser OK: /es and /en at ${widths.join(", ")}px, reduced motion, keyboard, room photos, images, estimates, WhatsApp and SEO.`);
} finally {
  await browser.close();
}
