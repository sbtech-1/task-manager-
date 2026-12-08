import { randomBytes, randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasSameOrigin } from "@/lib/server/request-origin";
import { actions, modules, type AccessRole, type Permission } from "@/lib/access";
import { employeeDatabase, hashEmployeePassword, readEmployeeSession, sessionCookie, type Database } from "@/lib/server/employee-session";
import type { User } from "@/types";

const catalog = new Set<string>(modules.flatMap(module => actions.map(action => `${module}:${action}`)));
const roleInput = z.object({
  kind: z.literal("role"),
  id: z.string().max(64),
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500),
  permissions: z.array(z.custom<Permission>(value => typeof value === "string" && catalog.has(value))).max(catalog.size),
});
const employeeInput = z.object({
  kind: z.literal("employee"),
  id: z.string().max(64).optional(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  mobile: z.string().max(40).optional(),
  joiningDate: z.string().max(10).optional(),
  departments: z.array(z.enum(["Sales", "Service", "Activation", "Billing"])).max(4),
  status: z.enum(["Active", "Inactive", "Invited"]),
  accessRoleId: z.string().min(1).max(64),
  password: z.string().max(256),
});
const change = z.discriminatedUnion("kind", [roleInput, employeeInput]);

const respond = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const forbidden = () => respond({ error: "Your role does not allow this action." }, 403);
const unavailable = () => respond({ error: "Employee access is unavailable." }, 503);
const token = (request: NextRequest) => request.cookies.get(sessionCookie)?.value ?? "";
type Identity = NonNullable<Awaited<ReturnType<typeof readEmployeeSession>>>;
type EmployeeRow = { id: string; employee_id: string; name: string; role_id: string; status: User["status"]; locked: number; profile: string };
type RoleRow = Omit<AccessRole, "permissions"> & { permissions: string };
const toRole = (row: RoleRow): AccessRole => ({ ...row, permissions: JSON.parse(row.permissions) });

function toEmployee(row: EmployeeRow): User {
  const profile = JSON.parse(row.profile) as Partial<User>;
  return {
    id: row.id, employeeId: row.employee_id, name: row.name, accessRoleId: row.role_id,
    role: row.role_id === "Admin" ? "Admin" : row.role_id === "Manager" ? "Manager" : "User",
    status: row.status, accountLocked: !!row.locked,
    email: profile.email ?? "", mobile: profile.mobile, joiningDate: profile.joiningDate,
    invitedDate: profile.invitedDate ?? "", departments: profile.departments ?? [],
  };
}

async function directory(db: Database, actor: Identity) {
  const permissions = actor.role.permissions;
  const canReadEmployees = permissions.includes("Employees:View");
  const canReadRoles = permissions.includes("Roles & Permissions:View") || permissions.includes("Employees:Assign");
  const employeeQuery = "SELECT id, employee_id, name, role_id, status, locked, profile FROM crm_employees";
  const [employees, roles] = await Promise.all([
    canReadEmployees
      ? db.prepare(employeeQuery + " ORDER BY name").bind().all<EmployeeRow>()
      : db.prepare(employeeQuery + " WHERE id = ?").bind(actor.id).all<EmployeeRow>(),
    canReadRoles
      ? db.prepare("SELECT id, name, permissions, description FROM crm_roles ORDER BY name").bind().all<RoleRow>()
      : Promise.resolve({ results: [] }),
  ]);
  const accessRoles = roles.results.map(toRole);
  if (!accessRoles.some(role => role.id === actor.role.id)) accessRoles.push(actor.role);
  return {
    userId: actor.id,
    users: employees.results.map(toEmployee),
    accessRoles: permissions.includes("Roles & Permissions:View") ? accessRoles :
      accessRoles.map(role => role.id === actor.role.id ? role : { ...role, permissions: [] }),
  };
}

export async function GET(request: NextRequest) {
  if (!token(request)) return respond({ error: "Sign in to continue." }, 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token(request));
    return actor ? respond(await directory(db, actor)) : respond({ error: "Sign in to continue." }, 401);
  } catch {
    return unavailable();
  }
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return forbidden();
  const input = change.safeParse(await request.json().catch(() => null));
  if (!input.success) return respond({ error: "Check the details and try again." }, 400);
  const data = input.data;
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token(request));
    if (!actor) return respond({ error: "Sign in to continue." }, 401);
    const can = (permission: Permission) => actor.role.permissions.includes(permission);
    const mayManage = (role: RoleRow) => toRole(role).permissions.every(can);
    const findRole = (id: string) => db.prepare("SELECT id, name, permissions, description FROM crm_roles WHERE id = ?").bind(id).first<RoleRow>();
    if (data.kind === "role") {
      if (!can(data.id ? "Roles & Permissions:Edit" : "Roles & Permissions:Create") || !data.permissions.every(can)) return forbidden();
      const permissions = JSON.stringify([...new Set(data.permissions)]);
      if (data.id) {
        const current = await findRole(data.id);
        if (!current) return respond({ error: "Role could not be found." }, 404);
        if (!mayManage(current) || data.id === "Admin" || data.id === actor.role.id) return forbidden();
        await db.prepare("UPDATE crm_roles SET name = ?, description = ?, permissions = ? WHERE id = ?")
          .bind(data.name, data.description, permissions, data.id).run();
      } else {
        await db.prepare("INSERT INTO crm_roles (id, name, description, permissions) VALUES (?, ?, ?, ?)")
          .bind(crypto.randomUUID(), data.name, data.description, permissions).run();
      }
    } else {
      if (!can(data.id ? "Employees:Edit" : "Employees:Create")) return forbidden();
      const target = data.id ? await db.prepare("SELECT id, employee_id, name, role_id, status, locked, profile FROM crm_employees WHERE id = ?").bind(data.id).first<EmployeeRow>() : null;
      if (data.id && !target) return respond({ error: "Employee could not be found." }, 404);
      const role = await findRole(data.accessRoleId);
      const previousRole = target && await findRole(target.role_id);
      if (!role || !mayManage(role) || (previousRole && !mayManage(previousRole))) return forbidden();
      if (role.id !== target?.role_id && !can("Employees:Assign")) return forbidden();
      if (target?.role_id === "Admin" && (target.id !== actor.id || data.status !== "Active" || role.id !== "Admin")) return forbidden();
      if (target?.id === actor.id && (data.status !== "Active" || role.id !== target.role_id)) return forbidden();
      if ((!target || data.password) && data.password.length < 12) return respond({ error: "Use a password with at least 12 characters." }, 400);
      const profile = JSON.stringify({
        email: data.email, mobile: data.mobile, joiningDate: data.joiningDate, departments: data.departments,
        invitedDate: target ? toEmployee(target).invitedDate : new Date().toISOString(),
      });
      if (target && !data.password) {
        await db.prepare("UPDATE crm_employees SET name = ?, role_id = ?, status = ?, profile = ?, session_version = session_version + (status <> ?) WHERE id = ?")
          .bind(data.name, role.id, data.status, profile, data.status, target.id).run();
      } else {
        const salt = randomBytes(16);
        const hash = await hashEmployeePassword(data.password, salt);
        if (target) {
          await db.prepare("UPDATE crm_employees SET name = ?, role_id = ?, status = ?, profile = ?, password_hash = ?, password_salt = ?, session_version = session_version + 1 WHERE id = ?")
            .bind(data.name, role.id, data.status, profile, hash, salt.toString("hex"), target.id).run();
        } else {
          await db.prepare("INSERT INTO crm_employees (id, employee_id, name, role_id, status, profile, password_hash, password_salt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
            .bind(crypto.randomUUID(), `EMP${randomInt(100000000, 1000000000)}`, data.name, role.id, data.status, profile, hash, salt.toString("hex")).run();
        }
      }
    }
    return respond(await directory(db, actor));
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return respond({ error: "That employee email or role name already exists." }, 409);
    }
    return unavailable();
  }
}
