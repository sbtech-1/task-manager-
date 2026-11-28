import {
  House,
  TrendingUp,
  Headphones,
  Wallet,
  FolderKanban,
  Users,
  ChartNoAxesCombined,
  LayoutDashboard,
  Inbox,
  ListChecks,
  Building2,
} from "lucide-react";
export const sections = [
  { id: "home", label: "Home", icon: House, href: "/home" },
  { id: "sales", label: "Sales", icon: TrendingUp, href: "" },
  {
    id: "service",
    label: "Service",
    icon: Headphones,
    href: "/service/onboarding",
  },
  {
    id: "billing",
    label: "Billing & Activation",
    icon: Wallet,
    href: "/billing/clients",
  },
  { id: "projects", label: "Projects", icon: FolderKanban, href: "" },
  { id: "users", label: "Users", icon: Users, href: "/users" },
  { id: "reports", label: "Reports", icon: ChartNoAxesCombined, href: "" },
] as const;
export type Section = (typeof sections)[number]["id"];
export type OperatingSection = "service" | "billing";
export const sectionById = (id: Section) =>
  sections.find((section) => section.id === id)!;
export function navigation(id: Section) {
  const dashboard = {
    label: "Dashboard",
    href: id === "home" ? "/home" : "/" + id + "/dashboard",
    icon: LayoutDashboard,
  };
  if (id === "home") return [dashboard];
  if (id === "users") return [{ label: "Users", href: "/users", icon: Users }];
  if (id !== "service" && id !== "billing") return [];
  return [
    {
      label: id === "service" ? "Client Onboarding" : "Clients",
      href: sectionById(id).href,
      icon: Building2,
    },
    dashboard,
    { label: "Inbox", href: "/" + id + "/inbox", icon: Inbox },
    { label: "My Tasks", href: "/" + id + "/my-tasks", icon: ListChecks },
  ];
}
export function sectionFor(path: string): Section {
  const segment = path.split("/")[1];
  return segment === "clients"
    ? "service"
    : (sections.find((section) => section.id === segment)?.id ?? "home");
}
export function tabFor(href: string, clientName?: string) {
  const section = sectionFor(href);
  const label =
    navigation(section).find((item) => item.href === href)?.label ??
    (href.startsWith("/clients/")
      ? (clientName ?? "Client detail")
      : href.startsWith("/tasks/")
        ? "Task detail"
        : sectionById(section).label);
  return { href, label, section };
}
