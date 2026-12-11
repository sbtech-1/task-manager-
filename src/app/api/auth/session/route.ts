import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { hasSameOrigin } from "@/lib/server/request-origin";
import {
  allowLoginAttempt,
  employeeDatabase,
  hashEmployeePassword,
  endEmployeeSession,
  readEmployeeSession,
  sessionCookie,
  sessionDuration,
  startEmployeeSession,
} from "@/lib/server/employee-session";

const credentials = z.object({
  employeeId: z.string().trim().toUpperCase().regex(/^EMP[0-9]{3,12}$/),
  password: z.string().min(1).max(256),
  newPassword: z.string().min(12).max(256).optional(),
  code: z.string().regex(/^\d{6}$/).optional(),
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
    const session = await startEmployeeSession(db, input.data.employeeId, input.data.password, input.data.newPassword, input.data.code);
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

export async function PATCH(request: NextRequest) {
  if (!hasSameOrigin(request)) return respond({ error: "Request origin is invalid." }, 403);
  const input = z.object({ password: z.string().min(1).max(256), newPassword: z.string().min(12).max(256) })
    .refine(value => value.password !== value.newPassword)
    .safeParse(await request.json().catch(() => null));
  if (!input.success) return respond({ error: "Choose a different password with at least 12 characters." }, 400);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, request.cookies.get(sessionCookie)?.value ?? "");
    if (!actor || actor.role.id !== "User") return respond({ error: "Employee sign-in is required." }, 403);
    if (!await allowLoginAttempt(db, actor.employeeId, request.headers.get("cf-connecting-ip"), "password-redemption")) {
      return respond({ error: "Too many attempts. Try again in a few minutes." }, 429);
    }
    const account = await db.prepare(`SELECT password_hash, password_salt, session_version FROM crm_employees
      WHERE id = ? AND status = 'Active' AND locked = 0 AND password_change_required = 0`)
      .bind(actor.id).first<{ password_hash: string; password_salt: string; session_version: number }>();
    if (!account) return respond({ error: "Account access changed. Sign in again." }, 409);
    const current = Buffer.from(await hashEmployeePassword(input.data.password, Buffer.from(account.password_salt, "hex")), "hex");
    const expected = Buffer.from(account.password_hash, "hex");
    if (current.length !== expected.length || !timingSafeEqual(current, expected)) {
      return respond({ error: "The current password does not match." }, 401);
    }
    const salt = randomBytes(16);
    const updated = await db.prepare(`UPDATE crm_employees SET password_hash = ?, password_salt = ?, session_version = session_version + 1
      WHERE id = ? AND session_version = ? AND status = 'Active' AND locked = 0 RETURNING id`)
      .bind(await hashEmployeePassword(input.data.newPassword, salt), salt.toString("hex"), actor.id, account.session_version).first();
    if (!updated) return respond({ error: "Account access changed. Sign in again." }, 409);
    const response = respond({ updated: true });
    response.cookies.set(sessionCookie, "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch {
    return unavailable();
  }
}
