import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasSameOrigin } from "@/lib/server/request-origin";
import {
  allowLoginAttempt,
  employeeDatabase,
  endEmployeeSession,
  readEmployeeSession,
  sessionCookie,
  sessionDuration,
  startEmployeeSession,
} from "@/lib/server/employee-session";

const credentials = z.object({
  employeeId: z.string().trim().toUpperCase().regex(/^EMP[0-9]{3,12}$/),
  password: z.string().min(1).max(256),
});
const cookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;
const respond = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const unavailable = () => respond({ error: "Employee access is unavailable." }, 503);

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return respond({ error: "Request origin is invalid." }, 403);
  const input = credentials.safeParse(await request.json().catch(() => null));
  if (!input.success) return respond({ error: "Enter an employee ID and password." }, 400);
  try {
    const db = await employeeDatabase();
    if (!await allowLoginAttempt(db, input.data.employeeId, request.headers.get("cf-connecting-ip"))) {
      return respond({ error: "Too many sign-in attempts. Try again in a few minutes." }, 429);
    }
    const session = await startEmployeeSession(db, input.data.employeeId, input.data.password);
    if (!session.token) return respond({ error: session.error }, 401);
    const previous = request.cookies.get(sessionCookie)?.value;
    if (previous) await endEmployeeSession(db, previous);
    const response = respond(session.employee);
    response.cookies.set(sessionCookie, session.token, { ...cookieOptions, maxAge: sessionDuration });
    return response;
  } catch {
    return unavailable();
  }
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return respond({ error: "Sign in to continue." }, 401);
  try {
    const employee = await readEmployeeSession(await employeeDatabase(), token);
    return employee ? respond(employee) : respond({ error: "Sign in to continue." }, 401);
  } catch {
    return unavailable();
  }
}

export async function DELETE(request: NextRequest) {
  if (!hasSameOrigin(request)) return respond({ error: "Request origin is invalid." }, 403);
  const token = request.cookies.get(sessionCookie)?.value;
  try {
    if (token) await endEmployeeSession(await employeeDatabase(), token);
    const response = respond({ signedOut: true });
    response.cookies.set(sessionCookie, "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch {
    return unavailable();
  }
}
