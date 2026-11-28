import type { ClientActivity } from "@/types";
export function logActivity(
  entries: ClientActivity[],
  entry: Omit<ClientActivity, "id" | "at">,
  at = new Date().toISOString(),
) {
  entries.unshift({ ...entry, id: crypto.randomUUID(), at });
}
