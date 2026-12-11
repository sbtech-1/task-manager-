import { randomBytes, randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasSameOrigin } from "@/lib/server/request-origin";
import { actions, assignableAccountRole, canAccessBilling, isBillingPermission, modules, type AccessRole, type Permission } from "@/lib/access";
import { employeeDatabase, hasAuthenticatorEnrollment, hashEmployeePassword, privilegedAccountRole, readEmployeeSession, sessionCookie, temporaryPasswordDuration, type Database } from "@/lib/server/employee-session";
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
  firstName: z.string().trim().min(1).max(60).optional(),
  lastName: z.string().trim().min(1).max(59).optional(),
  email: z.string().trim().email().max(254),
  mobile: z.string().max(40).optional(),
  joiningDate: z.string().max(10).optional(),
  departments: z.array(z.enum(["Sales", "Service", "Activation", "Billing"])).max(4),
  status: z.enum(["Active", "Inactive", "Invited"]),
  accessRoleId: z.string().min(1).max(64),
  password: z.string().max(256),
});
const roleAssignment = z.object({ kind: z.literal("employee-role"), id: z.string().uuid(), accessRoleId: z.string().min(1).max(64) });
const change = z.discriminatedUnion("kind", [roleInput, employeeInput, roleAssignment]);

const respond = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const forbidden = () => respond({ error: "Your role does not allow this action." }, 403);
const unavailable = () => respond({ error: "Employee access is unavailable." }, 503);
const token = (request: NextRequest) => request.cookies.get(sessionCookie)?.value ?? "";
type Identity = NonNullable<Awaited<ReturnType<typeof readEmployeeSession>>>;
type EmployeeRow = { id: string; employee_id: string; name: string; role_id: string; status: User["status"]; locked: number; profile: string; reporting_manager?: string; has_password?: number; session_version?: number };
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
    firstName: profile.firstName, lastName: profile.lastName, designation: profile.designation,
    reportingManager: row.reporting_manager,
  };
}

async function directory(db: Database, actor: Identity) {
  const permissions = actor.role.permissions;
  const canReadEmployees = permissions.includes("Employees:View");
  const canReadRoles = permissions.includes("Roles & Permissions:View") || permissions.includes("Employees:Assign");
  const employeeQuery = `SELECT id, employee_id, name, role_id, status, locked, profile,
    (SELECT manager.name FROM crm_employees manager WHERE manager.id = json_extract(crm_employees.profile, '$.managerId')) AS reporting_manager FROM crm_employees`;
  const [employees, roles] = await Promise.all([
    canReadEmployees
      ? actor.role.id === "Manager"
        ? db.prepare(employeeQuery + " WHERE id = ? OR setup_requested_by = ? ORDER BY name").bind(actor.id, actor.id).all<EmployeeRow>()
        : db.prepare(employeeQuery + " ORDER BY name").bind().all<EmployeeRow>()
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
    const auditId = request.nextUrl.searchParams.get("audit");
    if (auditId !== null) {
      if (!actor || actor.role.id !== "Admin" || !actor.role.permissions.includes("Employees:View")) return forbidden();
      if (!z.string().uuid().safeParse(auditId).success) return respond({ error: "Choose an employee." }, 400);
      const audit = await db.prepare(`
        SELECT a.id,a.action,a.created_at AS createdAt,e.name AS actorName
        FROM crm_employee_access_audit a JOIN crm_employees e ON e.id = a.actor_id
        WHERE a.employee_id = ? ORDER BY a.id DESC LIMIT 50
      `).bind(auditId).all();
      return respond(audit.results);
    }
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
    if (data.kind === "employee-role") {
      if (actor.role.id !== "Admin" || !can("Employees:Assign") || data.id === actor.id) return forbidden();
      const role = await findRole(data.accessRoleId);
      if (!role || !assignableAccountRole(role)) return respond({ error: "Choose Employee, Sales Manager, Service Manager or Admin." }, 400);
      const target = await db.prepare("SELECT employee_id, role_id, status, session_version FROM crm_employees WHERE id = ?")
        .bind(data.id).first<{ employee_id: string; role_id: string; status: User["status"]; session_version: number }>();
      if (!target) return respond({ error: "Employee could not be found." }, 404);
      if (target.role_id === role.id) return respond(await directory(db, actor));
      if (target.status === "Active" && privilegedAccountRole(role.id, toRole(role).permissions) &&
        !await hasAuthenticatorEnrollment(target.employee_id)) {
        return respond({ error: "Enroll the employee’s authenticator before assigning a privileged role." }, 409);
      }
      const updated = await db.prepare(`
        UPDATE crm_employees SET role_id = ?, access_changed_by = ?, session_version = session_version + 1
        WHERE id = ? AND session_version = ? RETURNING id
      `).bind(role.id, actor.id, data.id, target.session_version).first();
      if (!updated) return respond({ error: "The account changed. Refresh and try again." }, 409);
    } else if (data.kind === "role") {
      if (actor.role.id !== "Admin") return forbidden();
      if (!can(data.id ? "Roles & Permissions:Edit" : "Roles & Permissions:Create") || !data.permissions.every(can)) return forbidden();
      if (data.permissions.some(isBillingPermission) && !canAccessBilling(data.id)) {
        return respond({ error: "Billing & Activation is restricted to administrators and authorized manager roles." }, 400);
      }
      const permissions = JSON.stringify([...new Set<Permission>([...data.permissions, "Onboarding:View", "Onboarding:Create"])]);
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
      const target = data.id ? await db.prepare("SELECT id, employee_id, name, role_id, status, locked, profile, session_version, password_hash <> '' AS has_password FROM crm_employees WHERE id = ?").bind(data.id).first<EmployeeRow>() : null;
      if (data.id && !target) return respond({ error: "Employee could not be found." }, 404);
      if (target && data.accessRoleId !== target.role_id) return respond({ error: "Use Save role to change account access." }, 400);
      const managerRequest = actor.role.id !== "Admin" && !target;
      if (actor.role.id === "Manager" && target) return forbidden();
      if (target && actor.role.id !== "Admin" && data.status !== target.status) return forbidden();
      const role = await findRole(managerRequest ? "User" : data.accessRoleId);
      const previousRole = target && await findRole(target.role_id);
      if (!role || (!managerRequest && !mayManage(role)) || (previousRole && !mayManage(previousRole))) return forbidden();
      if (actor.role.id !== "Admin" && !managerRequest && (!target || target.role_id !== role.id)) return forbidden();
      if (!managerRequest && role.id !== target?.role_id && !can("Employees:Assign")) return forbidden();
      if (target?.role_id === "Admin" && (actor.role.id !== "Admin" || role.id !== "Admin" ||
        (target.status === "Active" && (target.id !== actor.id || data.status !== "Active")))) return forbidden();
      if (target?.id === actor.id && (data.status !== "Active" || role.id !== target.role_id)) return forbidden();
      if ((!target || data.firstName !== undefined || data.lastName !== undefined) && (!data.firstName || !data.lastName)) {
        return respond({ error: "Enter a first name and a last name." }, 400);
      }
      const existingProfile = target ? JSON.parse(target.profile) : {};
      const firstName = data.firstName ?? existingProfile.firstName;
      const lastName = data.lastName ?? existingProfile.lastName;
      const name = firstName && lastName ? `${firstName} ${lastName}` : data.name;
      const status = managerRequest ? "Invited" : data.status;
      if (status === "Active" && privilegedAccountRole(role.id, toRole(role).permissions) &&
        (!target || target.status !== "Active" || role.id !== target.role_id) &&
        (!target || !await hasAuthenticatorEnrollment(target.employee_id))) {
        return respond({ error: "Prepare the account as Invited and enroll its authenticator before activation." }, 409);
      }
      const profile = JSON.stringify({
        ...existingProfile, firstName, lastName,
        email: data.email.toLowerCase(), mobile: data.mobile, joiningDate: data.joiningDate, departments: data.departments,
        invitedDate: target ? toEmployee(target).invitedDate : new Date().toISOString(),
      });
      if (data.password && !managerRequest && actor.role.id !== "Admin") return forbidden();
      const needsPassword = status === "Active" && (!target || target.status === "Invited" || !target.has_password);
      if (needsPassword || (data.password && !managerRequest)) {
        if (data.password.length < 16) return respond({ error: "Generate a temporary password or enter at least 16 characters." }, 400);
      }
      const salt = data.password && !managerRequest ? randomBytes(16) : null;
      const hash = salt ? await hashEmployeePassword(data.password, salt) : "";
      const expires = Math.floor(Date.now() / 1000) + temporaryPasswordDuration;
      if (!target) {
        const created = await db.prepare(`
          INSERT INTO crm_employees (id, employee_id, name, role_id, status, profile, password_hash, password_salt,
            setup_requested_by, password_change_required, temporary_password_expires_at, access_changed_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULLIF(?, 0), ?)
          ON CONFLICT (employee_id) DO NOTHING RETURNING employee_id
        `).bind(crypto.randomUUID(), `EMP${randomInt(100000000, 1000000000)}`, name, role.id,
          status, profile, hash, salt?.toString("hex") ?? "", actor.id, Number(!!salt), salt ? expires : 0, actor.id)
          .first<{ employee_id: string }>();
        if (!created) return respond({ error: "An Employee ID could not be reserved. Try again." }, 409);
      } else if (salt) {
        if (actor.role.id !== "Admin") return forbidden();
        const approved = await db.prepare(`
          UPDATE crm_employees SET name = ?, role_id = ?, profile = ?, setup_approved_by = ?, status = ?,
            password_hash = ?, password_salt = ?, password_change_required = 1, temporary_password_expires_at = ?,
            session_version = session_version + 1, access_changed_by = ?
          WHERE id = ? AND status = ? AND session_version = ? AND locked = 0 RETURNING id
        `).bind(name, role.id, profile, actor.id, data.status, hash, salt.toString("hex"), expires, actor.id, target.id,
          target.status, target.session_version ?? -1).first<{ id: string }>();
        if (!approved) return respond({ error: "The account has changed. Refresh and try again." }, 409);
      } else {
        const saved = await db.prepare(`
          UPDATE crm_employees SET name = ?, role_id = ?, status = ?, profile = ?, setup_approved_by = NULL, access_changed_by = ?
          WHERE id = ? AND status = ? AND session_version = ? AND (? <> 'Active' OR password_hash <> '') RETURNING id
        `).bind(name, role.id, data.status, profile, actor.id, target.id, target.status, target.session_version ?? -1, data.status).first();
        if (!saved) return respond({ error: "The account changed. Refresh and try again." }, 409);
      }
    }
    return respond(await directory(db, actor));
  } catch (error) {
    if (error instanceof Error && error.message.includes("Keep at least one active administrator")) {
      return respond({ error: "Keep at least one active administrator." }, 409);
    }
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return respond({ error: "That employee email or role name already exists." }, 409);
    }
    return unavailable();
  }
}
