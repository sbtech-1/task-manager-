import { addDays, parseISO, setHours } from "date-fns";
import type {
  BundleService,
  Client,
  Marketplace,
  MarketplaceStatus,
  OnboardingOwnerRole,
  Task,
  User,
} from "@/types";

type Step = {
  id: string;
  title: string;
  owner: OnboardingOwnerRole;
  dueOffsetDays: number;
  dependsOn: string[];
  service?: "listing" | "ads" | "meta";
};
function template(
  account: string,
  verification: string,
  approval: string | undefined,
  listing: string,
  ads: string,
) {
  const review = approval ? "approval" : "verification";
  return [
    {
      id: "account",
      title: account,
      owner: "Account Manager",
      dueOffsetDays: 0,
      dependsOn: [],
    },
    {
      id: "documents",
      title: "Collect and submit business documents",
      owner: "Account Manager",
      dueOffsetDays: 2,
      dependsOn: ["account"],
    },
    {
      id: "verification",
      title: verification,
      owner: "Account Manager",
      dueOffsetDays: 5,
      dependsOn: ["documents"],
    },
    ...(approval
      ? [
          {
            id: "approval",
            title: approval,
            owner: "Account Manager" as const,
            dueOffsetDays: 7,
            dependsOn: ["verification"],
          },
        ]
      : []),
    {
      id: "listing",
      title: listing,
      owner: "Listing team",
      dueOffsetDays: 9,
      dependsOn: [review],
      service: "listing",
    },
    {
      id: "ads",
      title: ads,
      owner: "Ads team",
      dueOffsetDays: 11,
      dependsOn: [review, "listing"],
      service: "ads",
    },
    {
      id: "meta",
      title: "Set up Meta Ads tracking and campaign",
      owner: "Ads team",
      dueOffsetDays: 11,
      dependsOn: [review],
      service: "meta",
    },
    {
      id: "launch",
      title: "Confirm go-live",
      owner: "Account Manager",
      dueOffsetDays: 14,
      dependsOn: [review, "listing", "ads", "meta"],
    },
  ] satisfies Step[];
}
export const onboardingTemplates: Record<Marketplace, Step[]> = {
  Amazon: template(
    "Create Seller Central account",
    "Verify GST and seller identity",
    "Confirm brand authorisation",
    "Prepare ASIN listings",
    "Set up Sponsored Products",
  ),
  Flipkart: template(
    "Create Flipkart seller account",
    "Verify GST and bank details",
    "Obtain brand and category approval",
    "Upload category-mapped catalogue",
    "Set up Flipkart Ads",
  ),
  Myntra: template(
    "Register brand with Myntra",
    "Verify business and catalogue documents",
    "Obtain Myntra brand approval",
    "Upload size charts and listings",
    "Prepare Myntra promotions",
  ),
  Ajio: template(
    "Register on AJIO Commerce",
    "Verify seller documents",
    "Confirm brand approval",
    "Upload apparel listings",
    "Prepare AJIO launch promotions",
  ),
  Meesho: template(
    "Create Meesho supplier account",
    "Verify seller and tax details",
    undefined,
    "Publish first Meesho catalogue",
    "Review campaign eligibility",
  ),
  Walmart: template(
    "Create Walmart Marketplace account",
    "Verify business and payout details",
    "Confirm brand and category approval",
    "Set up Walmart item catalogue",
    "Configure Walmart Connect ads",
  ),
  "Own website": template(
    "Confirm store platform and domain",
    "Verify domain and payment settings",
    undefined,
    "Build store product catalogue",
    "Configure store conversion tracking",
  ),
};
export const marketplaceStatuses: MarketplaceStatus[] = [
  "Not started",
  "Documents pending",
  "Under review",
  "Approved",
  "Live",
];
export const marketplaceHints: Record<Marketplace, string> = {
  Amazon:
    "GST verification can take up to about 72 hours. Other steps can continue meanwhile.",
  Flipkart: "Progress completes only after brand and category approval.",
  Myntra: "Confirm brand approval and catalogue requirements before launch.",
  Ajio: "Keep brand authorisation and apparel attributes ready.",
  Meesho: "Review catalogue requirements before publishing.",
  Walmart: "Confirm business and payout details during setup.",
  "Own website": "Verify domain, checkout and tracking before launch.",
};
export const targetMarketplaces = (client: Client) => [
  ...new Set(client.intake?.growOn ?? client.marketplaces),
];
export function marketplaceStatus(
  client: Client,
  marketplace: Marketplace,
): MarketplaceStatus {
  return (
    client.marketplaceStatuses?.[marketplace] ??
    (client.status === "Live"
      ? "Live"
      : client.status === "In onboarding"
        ? "Documents pending"
        : "Not started")
  );
}
export function onboardingProgress(client: Client) {
  const markets = targetMarketplaces(client);
  return markets.length
    ? Math.round(
        markets.reduce(
          (sum, market) =>
            sum +
            marketplaceStatuses.indexOf(marketplaceStatus(client, market)) * 25,
          0,
        ) / markets.length,
      )
    : 0;
}
function includesStep(
  service: Step["service"],
  services: BundleService[],
  marketplace: Marketplace,
) {
  if (service === "listing")
    return (
      services.includes("Product listing and catalog design") ||
      (marketplace === "Own website" &&
        services.includes("Website (Shopify / ShopDeck)"))
    );
  if (service === "ads")
    return (
      marketplace !== "Own website" && services.includes("Marketplace ads")
    );
  if (service === "meta") return services.includes("Meta Ads management");
  return true;
}
export function generateOnboardingTasks(
  client: Client,
  users: User[],
  actorId: string,
  legacy = false,
): Task[] {
  return targetMarketplaces(client).flatMap((marketplace) => {
    const steps = onboardingTemplates[marketplace].filter((step) =>
      includesStep(step.service, client.bundle?.services ?? [], marketplace),
    );
    const taskId = (step: string) => client.id + ":" + marketplace + ":" + step;
    const completed = new Set<string>();
    const legacyIndex: Record<string, number> = {
      account: 0,
      documents: 1,
      listing: 2,
      ads: 3,
    };
    return steps.map((step, order) => {
      const dependencies = step.dependsOn.filter((id) =>
        steps.some((item) => item.id === id),
      );
      const done =
        legacy &&
        (client.status === "Live" ||
          (!!client.checklist?.includes(
            marketplace + ":" + legacyIndex[step.id],
          ) &&
            dependencies.every((id) => completed.has(id))));
      if (done) completed.add(step.id);
      const department =
        step.owner === "Listing team"
          ? "Activation"
          : step.owner === "Ads team"
            ? "Sales"
            : null;
      const owner = users.find(
        (user) =>
          user.status === "Active" &&
          user.role === "User" &&
          department &&
          user.departments.includes(department),
      );
      return {
        id: taskId(step.id),
        clientId: client.id,
        title: marketplace + " · " + step.title,
        projectId: "",
        department: "Service",
        creatorId: actorId,
        assigneeIds: [owner?.id ?? client.accountManagerId],
        sharedWith:
          owner && owner.id !== client.accountManagerId
            ? [client.accountManagerId]
            : [],
        start: parseISO(client.onboardingDate).toISOString(),
        due: setHours(
          addDays(parseISO(client.onboardingDate), step.dueOffsetDays),
          17,
        ).toISOString(),
        status: done ? "Complete" : "To Do",
        priority: "Medium",
        progress: done ? 100 : 0,
        remaining: "",
        description: step.title + " for " + client.name + ".",
        subtasks: [],
        attachments: [],
        driveLink: "",
        comments: [],
        onboardingStep: {
          marketplace,
          title: step.title,
          owner: step.owner,
          order,
          dependsOn: dependencies.map(taskId),
        },
      };
    });
  });
}
export function incompleteDependencies(task: Task, tasks: Task[]) {
  return (task.onboardingStep?.dependsOn ?? []).flatMap((id) => {
    const dependency = tasks.find((item) => item.id === id);
    return dependency?.status === "Complete"
      ? []
      : [
          dependency?.onboardingStep?.title ??
            dependency?.title ??
            "Prerequisite step",
        ];
  });
}
