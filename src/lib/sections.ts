import { serverAccessEnabled } from "./serverAccess";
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
  { id: "sales", label: "Sales", icon: TrendingUp, href: serverAccessEnabled ? "/sales/leads" : "" },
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
  { id: "projects", label: "Projects", icon: FolderKanban, href: serverAccessEnabled ? "/projects" : "" },
  { id: "users", label: "Employees", icon: Users, href: "/users" },
  { id: "reports", label: "Reports", icon: ChartNoAxesCombined, href: "/reports" },
] as const;
export type Section = (typeof sections)[number]["id"];
export const sectionPermissions = {
  home: ["Dashboard:View"],
  sales: serverAccessEnabled ? ["Leads:View"] : ["Sales:View", "Leads:View"],
  service: ["Onboarding:View"],
  billing: ["Billing:View", "Account Activation:View"],
  projects: ["Projects:View"],
  users: ["Employees:View", "Roles & Permissions:View"],
  reports: ["Reports:View"],
} as const satisfies Record<Section, readonly import("./access").Permission[]>;
export function defaultPageForRole(role?: import("./access").AccessRole) {
  const can = (permission: import("./access").Permission) => role?.permissions.includes(permission) ?? false;
  if (serverAccessEnabled && role?.id !== "Admin" && can("Leads:View") && can("Leads:Assign")) return "/sales/leads";
  if (serverAccessEnabled && role?.id !== "Admin" && can("Onboarding:View") &&
    (role?.id === "Manager" || can("Onboarding:Edit"))) return "/service/dashboard";
  if (serverAccessEnabled && role?.id === "User" && can("Tasks:View")) return "/my-tasks";
  const section = sections.find(item => item.href && sectionPermissions[item.id].some(can));
  if (section) return section.href;
  if (can("Projects:View")) return "/projects";
  if (can("Tasks:View")) return "/my-tasks";
  if (can("Reports:View")) return "/reports";
  return "/home";
}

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
  if (id === "sales" && serverAccessEnabled) return [{ label: "Leads", href: "/sales/leads", icon: TrendingUp }];
  if (id === "projects" && serverAccessEnabled) return [{ label: "Projects", href: "/projects", icon: FolderKanban }];
  if (id === "users") return [{ label: "Employee Management", href: "/users", icon: Users }];
  if (id === "reports") return [{ label: "Reports", href: "/reports", icon: ChartNoAxesCombined }];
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
  const path = href.split(/[?#]/, 1)[0];
  if (path === "/inbox" || path === "/my-tasks") {
    return { href: path, label: path === "/inbox" ? "Inbox" : "My Tasks", section: "home" as const };
  }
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
