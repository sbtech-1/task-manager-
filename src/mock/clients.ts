import type { Client } from "@/types";
import { bundleEndDate } from "@/lib/onboarding";
import { displayDate, relativeDate } from "@/lib/dates";
const day = (offset: number) => displayDate(relativeDate(offset), "yyyy-MM-dd");
const seeds: Pick<
  Client,
  "id" | "name" | "accountManagerId" | "marketplaces" | "status" | "tasks"
>[] = [
  {
    id: "c1",
    name: "Banyan Naturals",
    accountManagerId: "u2",
    marketplaces: ["Amazon", "Flipkart"],
    status: "In onboarding",
    tasks: ["marketplace-launch-1", "marketplace-launch-2"],
  },
  {
    id: "c2",
    name: "Northstar Home",
    accountManagerId: "u3",
    marketplaces: ["Amazon", "Walmart", "Own website"],
    status: "Live",
    tasks: ["account-operations-1"],
  },
  {
    id: "c3",
    name: "Mosaic Retail",
    accountManagerId: "u2",
    marketplaces: ["Meesho", "Flipkart"],
    status: "In onboarding",
    tasks: ["seller-growth-1"],
  },
  {
    id: "c4",
    name: "Indigo Loom",
    accountManagerId: "u2",
    marketplaces: ["Myntra", "Ajio"],
    status: "New",
    tasks: ["onboarding-indigo"],
  },
  {
    id: "c5",
    name: "Juniper Kitchen",
    accountManagerId: "u3",
    marketplaces: ["Amazon", "Own website"],
    status: "In onboarding",
    tasks: ["onboarding-juniper"],
  },
  {
    id: "c6",
    name: "Terra Trail",
    accountManagerId: "u4",
    marketplaces: ["Walmart", "Amazon"],
    status: "Live",
    tasks: [],
  },
];
export const clients: Client[] = seeds.map((seed, index) => {
  const onboardingDate = day(-3 - index * 4);
  const renewalOffset = [null, -7, null, null, -17, -25][index];
  const startDate = day(renewalOffset ?? -3 - index * 4);
  const validityMonths = renewalOffset === null ? 3 : 1;
  return {
    ...seed,
    onboardingDate,
    createdAt: relativeDate(-3 - index * 4),
    reminder:
      index % 2 === 0
        ? {
            date: day(index + 1),
            note: "Follow up on catalogue and onboarding milestones.",
            repeat: "Does not repeat",
          }
        : null,
    bundle: {
      services:
        index === 0
          ? ["Marketplace onboarding", "Product listing and catalog design"]
          : ["Marketplace onboarding"],
      startDate,
      validityMonths,
      endDate: bundleEndDate(startDate, validityMonths),
    },
    checklist:
      seed.status === "New"
        ? []
        : seed.marketplaces.map((marketplace) => marketplace + ":0"),
    marketplaceStatuses:
      index === 0
        ? { Amazon: "Documents pending", Flipkart: "Under review" }
        : undefined,
  };
});
