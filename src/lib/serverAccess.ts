export const serverAccessEnabled = process.env.NEXT_PUBLIC_CRM_SERVER_ACCESS === "true";

export async function accessRequest<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    cache: "no-store",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 401 && method === "GET") return null as T;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Employee access is unavailable.");
  return result;
}
