import {
  addDays,
  differenceInCalendarDays,
  format,
  isSameMonth,
  parseISO,
} from "date-fns";
import type { Client } from "@/types";
export const buckets = [
  "Pay due in 15 days",
  "Pay due in 30 days",
  "Pay due this month",
  "Overdue",
] as const;
export function daysRemaining(date: string, now = new Date()) {
  return differenceInCalendarDays(parseISO(date), now);
}
export function endingSoon(client: Client) {
  const days = client.bundle ? daysRemaining(client.bundle.endDate) : Infinity;
  return days >= 0 && days <= 30
    ? days <= 7
      ? 7
      : days <= 15
        ? 15
        : 30
    : null;
}
export function hasStalled(at: string, now = new Date()) {
  return daysRemaining(at, now) <= -5;
}
export const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
export function mockRenewals(clients: Client[]) {
  const offsets = [-4, 3, 12, 19, 27, -1];
  return clients
    .filter((client) => client.bundle)
    .flatMap((client, index) =>
      client.marketplaces.slice(0, 2).map((marketplace, i) => ({
        id: client.id + marketplace,
        company: client.name,
        brand: index === 0 ? "Banyan Essentials" : client.name,
        marketplace,
        amount: 8500 + index * 2750 + i * 1800,
        due: format(
          addDays(new Date(), offsets[index % offsets.length] + i),
          "yyyy-MM-dd",
        ),
      })),
    );
}
export function inBucket(date: string, bucket: (typeof buckets)[number]) {
  const days = daysRemaining(date);
  if (bucket === "Overdue") return days < 0;
  if (days < 0) return false;
  return bucket === buckets[0]
    ? days <= 15
    : bucket === buckets[1]
      ? days <= 30
      : isSameMonth(parseISO(date), new Date());
}
