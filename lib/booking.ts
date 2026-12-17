import type { Locale } from "@/config/site";
import { packageIds, rates, roomIds, type Occupancy, type PackageId, type RoomId } from "../config/rates";
import { booking } from "../dictionaries/booking";

const DAY_MS = 86_400_000;
const colombiaDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit",
});
const numberFormats = {
  es: new Intl.NumberFormat("es-CO"),
  en: new Intl.NumberFormat("en-US"),
};

export type BookingInput = {
  arrival: string;
  departure: string;
  occupancy: number;
  room: string;
  packageId: string;
  pet: boolean;
};

type BookingErrors = Partial<Record<
  Exclude<keyof BookingInput, "pet">,
  keyof typeof booking.es.errors
>>;

export type QuoteDetails = Omit<BookingInput, "occupancy" | "room" | "packageId"> & {
  occupancy: Occupancy;
  room: RoomId;
  packageId: PackageId;
  nights: number;
  roomSubtotal: number;
  mealSubtotal: number;
  nightly: number;
  total: number;
};

function parseDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return null;
  // Use UTC only for calendar arithmetic; these dates do not represent times of day.
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? date.getTime()
    : null;
}

export function todayInColombia(now = new Date()) {
  const parts = colombiaDate.formatToParts(now);
  const part = (type: "year" | "month" | "day") => parts.find((p) => p.type === type)?.value;
  return `${part("year")?.padStart(4, "0")}-${part("month")}-${part("day")}`;
}

export function nightlyRate(room: RoomId, occupancy: Occupancy, packageId: PackageId) {
  return rates.rooms[room].nightly[occupancy] + rates.packages[packageId].supplement * occupancy;
}

export function queenUpgrade(room: RoomId, occupancy: Occupancy, nights: number) {
  const nightly = rates.rooms.queen.nightly[occupancy] - rates.rooms[room].nightly[occupancy];
  return { nightly, total: nightly * nights };
}

export function calculateQuote(
  input: BookingInput,
  now = new Date(),
): { ok: false; errors: BookingErrors } | { ok: true; quote: QuoteDetails } {
  const arrival = parseDay(input.arrival);
  const departure = parseDay(input.departure);
  const errors: BookingErrors = {};
  const occupancy = input.occupancy === 1 || input.occupancy === 2 ? input.occupancy : null;
  const room = roomIds.find((id) => id === input.room);
  const packageId = packageIds.find((id) => id === input.packageId);

  if (!input.arrival) errors.arrival = "arrivalRequired";
  else if (arrival === null) errors.arrival = "invalidDate";
  else if (input.arrival < todayInColombia(now)) errors.arrival = "pastArrival";

  if (!input.departure) errors.departure = "departureRequired";
  else if (departure === null) errors.departure = "invalidDate";
  else if (arrival !== null && departure <= arrival) errors.departure = "departureOrder";

  if (occupancy === null) errors.occupancy = "occupancy";
  if (!room) errors.room = "room";
  if (!packageId) errors.packageId = "package";

  if (arrival === null || departure === null || occupancy === null || !room || !packageId
    || Object.keys(errors).length > 0) return { ok: false, errors };

  const nights = (departure - arrival) / DAY_MS;
  const nightly = nightlyRate(room, occupancy, packageId);
  return {
    ok: true,
    quote: {
      ...input,
      occupancy,
      room,
      packageId,
      nights,
      roomSubtotal: rates.rooms[room].nightly[occupancy] * nights,
      mealSubtotal: rates.packages[packageId].supplement * occupancy * nights,
      nightly,
      total: nightly * nights,
    },
  };
}

export function formatCOP(amount: number, locale: Locale) {
  return `$${numberFormats[locale].format(amount)}`;
}

export function bookingMessage(quote: QuoteDetails, locale: Locale) {
  const copy = booking[locale];
  const formatDate = new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", {
    dateStyle: "medium", timeZone: "UTC",
  });
  return [
    copy.message.greeting,
    "",
    `${copy.message.room}: ${rates.rooms[quote.room].name[locale]}`,
    `${copy.message.guests}: ${quote.occupancy}`,
    `${copy.message.package}: ${rates.packages[quote.packageId].name[locale]}`,
    `${copy.arrival}: ${formatDate.format(new Date(`${quote.arrival}T00:00:00Z`))}`,
    `${copy.departure}: ${formatDate.format(new Date(`${quote.departure}T00:00:00Z`))}`,
    `${copy.message.nights}: ${copy.nights(quote.nights)}`,
    `${copy.message.pet}: ${quote.pet ? copy.message.petYes : copy.message.petNo}`,
    `${copy.message.estimatedTotal}: ${formatCOP(quote.total, locale)} COP`,
    "",
    copy.message.close,
  ].join("\n");
}
