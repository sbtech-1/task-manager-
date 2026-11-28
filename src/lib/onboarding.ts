import { addMonths, format, parseISO } from "date-fns";
import type { Client } from "@/types";
export const marketplaces = [
  "Amazon",
  "Flipkart",
  "Myntra",
  "Ajio",
  "Meesho",
  "Walmart",
  "Own website",
] as const;
export const bundleServices = [
  "Marketplace onboarding",
  "Product listing and catalog design",
  "Meta Ads management",
  "Marketplace ads",
  "Website (Shopify / ShopDeck)",
  "Growth planning and account management",
] as const;
export const clientStatuses = ["New", "In onboarding", "Live"] as const;
export const validityOptions = ["1", "3", "6", "12"] as const;
export const repeatOptions = ["Does not repeat", "Weekly", "Monthly"] as const;
export function bundleEndDate(start: string, months: number) {
  return format(addMonths(parseISO(start), months), "yyyy-MM-dd");
}
export function openTaskCount(
  client: Client,
  tasks: { id: string; status: string }[],
) {
  return tasks.filter(
    (task) => client.tasks.includes(task.id) && task.status !== "Complete",
  ).length;
}
