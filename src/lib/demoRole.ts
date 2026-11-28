import { roles } from "./constants";
import type { Role } from "@/types";

const storageKey = "sb-demo-role";
export const demoIds: Record<Role, string> = {
  Admin: "u1",
  Manager: "u2",
  User: "u4",
};
export function readDemoRole(): Role {
  try {
    const stored = sessionStorage.getItem(storageKey);
    return roles.find((role) => role === stored) ?? "Admin";
  } catch {
    return "Admin";
  }
}
export function saveDemoRole(role: Role) {
  try {
    sessionStorage.setItem(storageKey, role);
  } catch {}
}
export function clearDemoRole() {
  try {
    sessionStorage.removeItem(storageKey);
  } catch {}
}
