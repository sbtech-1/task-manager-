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
export const workTemplates = {
  Amazon: [
    "Create seller account",
    "Verify GST and bank documents",
    "Prepare ASIN listings",
    "Set up Sponsored Products",
  ],
  Flipkart: [
    "Create seller account",
    "Verify GST and bank documents",
    "Map categories and upload listings",
    "Set up marketplace ads",
  ],
  Myntra: [
    "Submit brand approval",
    "Collect catalogue and brand documents",
    "Upload size charts and listings",
    "Review launch promotions",
  ],
  Ajio: [
    "Complete seller registration",
    "Submit brand authorisation",
    "Validate apparel listings",
    "Prepare launch promotions",
  ],
  Meesho: [
    "Create supplier account",
    "Verify tax details",
    "Publish first catalogue",
    "Review campaign eligibility",
  ],
  Walmart: [
    "Create Marketplace account",
    "Verify business documentation",
    "Set up item catalogue",
    "Configure advertising",
  ],
  "Own website": [
    "Confirm store platform and domain",
    "Collect brand assets",
    "Build product catalogue",
    "Configure tracking and ads",
  ],
} satisfies Record<(typeof marketplaces)[number], string[]>;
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
