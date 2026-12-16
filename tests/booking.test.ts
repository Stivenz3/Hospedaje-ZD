import { strict as assert } from "node:assert";
import { test } from "node:test";
import { whatsapp } from "../config/site";
import { bookingMessage, calculateQuote, queenUpgrade, todayInColombia, type BookingInput } from "../lib/booking";

const now = new Date("2026-12-17T02:00:00Z"); // Dec 16 in Colombia
const input: BookingInput = {
  arrival: "2026-12-16",
  departure: "2026-12-17",
  room: "double",
  occupancy: 1,
  packageId: "road",
  pet: false,
};

function quote(overrides: Partial<BookingInput> = {}, clock = now) {
  const result = calculateQuote({ ...input, ...overrides }, clock);
  if (!result.ok) assert.fail(JSON.stringify(result.errors));
  return result.quote;
}

const cases = [
  ["double", 1, "road", 1, 50_000],
  ["double", 2, "breakfast", 1, 111_000],
  ["twin", 2, "dinner", 1, 151_000],
  ["queen", 1, "full", 1, 120_000],
  ["queen", 2, "full", 1, 210_000],
  ["queen", 2, "breakfast", 2, 292_000],
] as const;

for (const [room, occupancy, packageId, nights, total] of cases) {
  test(`${room}, ${occupancy} guest(s), ${packageId}, ${nights} night(s): ${total} COP`, () => {
    const estimate = quote({ room, occupancy, packageId, departure: nights === 1 ? "2026-12-17" : "2026-12-18" });
    assert.equal(estimate.total, total);
    assert.equal(estimate.nights, nights);
    assert.equal(estimate.roomSubtotal + estimate.mealSubtotal, total);
  });
}

test("Twin to Queen: 15,000/25,000 COP more per night for one/two guests", () => {
  assert.deepEqual(queenUpgrade("twin", 1, 2), { nightly: 15_000, total: 30_000 });
  assert.deepEqual(queenUpgrade("twin", 2, 2), { nightly: 25_000, total: 50_000 });
});

test("Colombia local midnight determines the earliest arrival; today is allowed", () => {
  const before = new Date("2026-12-17T04:59:59Z");
  const after = new Date("2026-12-17T05:00:00Z");
  assert.equal(todayInColombia(before), "2026-12-16");
  assert.equal(todayInColombia(after), "2026-12-17");
  assert.equal(quote({}, before).nights, 1);
  assert.deepEqual(calculateQuote(input, after), { ok: false, errors: { arrival: "pastArrival" } });
});

test("rejects equal or earlier departure dates", () => {
  for (const departure of ["2026-12-16", "2026-12-15"]) {
    assert.deepEqual(calculateQuote({ ...input, departure }, now), {
      ok: false, errors: { departure: "departureOrder" },
    });
  }
});

test("rejects missing, malformed and nonexistent calendar dates", () => {
  assert.deepEqual(calculateQuote({ ...input, arrival: "", departure: "" }, now), {
    ok: false, errors: { arrival: "arrivalRequired", departure: "departureRequired" },
  });
  for (const departure of ["2027-02-29", "2027-04-31", "2027-2-01", "2027-13-01", "0000-01-01"]) {
    assert.deepEqual(calculateQuote({ ...input, departure }, now), {
      ok: false, errors: { departure: "invalidDate" },
    });
  }
});

test("counts nights across leap day and year boundaries", () => {
  assert.equal(quote({ arrival: "2028-02-28", departure: "2028-03-01" }).nights, 2);
  assert.equal(quote({ arrival: "2026-12-31", departure: "2027-01-01" }).nights, 1);
});

test("rejects unsupported occupancy, room and package selections", () => {
  for (const occupancy of [0, 3, 1.5, NaN]) {
    assert.deepEqual(calculateQuote({ ...input, occupancy, room: "unknown", packageId: "corporate" }, now), {
      ok: false, errors: { occupancy: "occupancy", room: "room", packageId: "package" },
    });
  }
});

test("pet stays do not alter the estimate and the inquiry is localized", () => {
  const estimate = quote({ pet: true, packageId: "breakfast" });
  assert.equal(estimate.total, quote({ packageId: "breakfast" }).total);
  assert.match(bookingMessage(estimate, "es"), /Amanecer ZD[\s\S]*Mascota: Sí[\s\S]*\$63\.000 COP/);
  assert.match(bookingMessage(estimate, "en"), /Bed & Breakfast[\s\S]*Pet: Yes[\s\S]*\$63,000 COP/);
});

test("the WhatsApp utility encodes the localized inquiry as a single text parameter", () => {
  const estimate = quote({ packageId: "breakfast" });
  for (const locale of ["es", "en"] as const) {
    const message = bookingMessage(estimate, locale);
    const url = new URL(whatsapp(message));
    assert.equal(url.origin, "https://wa.me");
    assert.equal(url.pathname, "/573214329863");
    assert.deepEqual([...url.searchParams], [["text", message]]);
  }
});
