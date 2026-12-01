import type { NewTrip } from "../api/trips";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days since 1970-01-01 for a "YYYY-MM-DD" date. */
function dayNumber(date: string): number {
  return Math.round(Date.parse(date) / DAY_MS);
}

function todayDayNumber(): number {
  const now = new Date();
  return Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS);
}

/** How many days the trip lasts, counting its start and end dates. */
export function tripLengthDays(trip: NewTrip): number {
  return dayNumber(trip.endDate) - dayNumber(trip.startDate) + 1;
}

/** How many days from today until the trip starts (negative if it already started). */
export function daysUntilStart(trip: NewTrip): number {
  return dayNumber(trip.startDate) - todayDayNumber();
}
