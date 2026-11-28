import type { Department, Priority, Role, Status } from "@/types";
export const departments: Department[] = [
  "Sales",
  "Service",
  "Activation",
  "Billing",
];
export const statuses: Status[] = [
  "To Do",
  "In Progress",
  "Review",
  "Complete",
];
export const priorities: Priority[] = ["Low", "Medium", "High", "Urgent"];
export const roles: Role[] = ["Admin", "Manager", "User"];
