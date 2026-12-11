import type { User } from "@/types";

export const modules = ["Dashboard", "Employees", "Roles & Permissions", "Leads", "Sales", "Onboarding", "Billing", "Account Activation", "Projects", "Tasks", "Reports"] as const;
export const actions = ["View", "Create", "Edit", "Delete", "Assign"] as const;
export type Module = typeof modules[number];
export type Permission = `${Module}:${typeof actions[number]}`;
export type AccessRole = { id: string; name: string; description: string; permissions: Permission[] };
export const isBillingPermission = (permission: Permission) =>
  permission.startsWith("Billing:") || permission.startsWith("Account Activation:");
const billingRoles = new Set(["Admin", "SalesManager", "ServiceManager", "StagingSalesManager", "StagingServiceManager"]);
export const canAccessBilling = (roleId: string | undefined) => !!roleId && billingRoles.has(roleId);
export const canViewWorkspaceReports = (role?: AccessRole) =>
  role?.id === "Admin" && role.permissions.includes("Reports:View");
export const assignableAccountRole = (role: Pick<AccessRole, "id" | "name">) =>
  role.id === "Admin" || role.id === "User" || ["sales manager", "service manager"].includes(role.name.toLowerCase());

export const initialRoles: AccessRole[] = [
  { id: "Admin", name: "Administrator", description: "Workspace administration and operational access.", permissions: modules.flatMap(module => actions.map(action => `${module}:${action}` as const)) },
  { id: "Manager", name: "Manager", description: "Service and project coordination.", permissions: ["Dashboard:View", "Onboarding:View", "Onboarding:Create", "Projects:View", "Tasks:View"] },
  { id: "User", name: "Employee", description: "Assigned operational work.", permissions: ["Dashboard:View", "Onboarding:View", "Onboarding:Create", "Projects:View", "Tasks:View"] },
];

export const employeeId = (user: User) => user.employeeId ?? `EMP${user.id.replace(/^u/, "").padStart(3, "0")}`;
export const assignedRole = (user: User, roles: AccessRole[]) => roles.find(role => role.id === (user.accessRoleId ?? user.role));
export const sessionEmployeeKey = "sb-preview-employee";
// Public credentials for seeded preview accounts only.
export const demoEmployeePassword = (id: string) =>
  id === "EMP001" ? "DemoAccess2026" : `DemoAccess-${id}`;

export async function demoPasswordDigest(password: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}
