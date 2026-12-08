import type { NextRequest } from "next/server";

export function hasSameOrigin(request: NextRequest) {
  const value = request.headers.get("origin");
  if (!value) return false;
  if (value === request.nextUrl.origin) return true;
  try {
    // OpenNext may reconstruct the internal Next.js URL as HTTP.
    const origin = new URL(value);
    return origin.protocol === "https:" &&
      origin.origin === value &&
      origin.host === request.headers.get("host");
  } catch {
    return false;
  }
}
