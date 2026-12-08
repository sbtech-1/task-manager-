import { scrypt, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Permission } from "@/lib/access";

export type Database = {
  prepare(sql: string): {
    bind(...values: (string | number)[]): {
      first<T>(): Promise<T | null>;
      all<T>(): Promise<{ results: T[] }>;
      run(): Promise<unknown>;
    };
  };
};

type Account = {
  id: string;
  employee_id: string;
  name: string;
  role_name: string;
  role_id: string;
  status: string;
  locked: number;
  session_version: number;
  permissions: string;
};
type Credential = Account & { password_hash: string; password_salt: string };

export const sessionCookie = "__Host-sb-session";
export const sessionDuration = 8 * 60 * 60;
export async function hashEmployeePassword(password: string, salt: Buffer) {
  const key = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 32, { N: 16_384, r: 8, p: 5 }, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
  return hex(key);
}
const encode = new TextEncoder();
const hex = (value: ArrayBuffer | Uint8Array) =>
  Array.from(value instanceof Uint8Array ? value : new Uint8Array(value), byte => byte.toString(16).padStart(2, "0")).join("");
const tokenHash = async (token: string) => hex(await crypto.subtle.digest("SHA-256", encode.encode(token)));

const selectAccount = `
  SELECT e.id, e.employee_id, e.name, e.status, e.locked, e.session_version, r.id AS role_id, r.name AS role_name, r.permissions
`;
const joinRole = "FROM crm_employees e JOIN crm_roles r ON r.id = e.role_id";

export async function employeeDatabase() {
  const { env } = await getCloudflareContext({ async: true });
  const binding = (env as { CRM_DB?: Database }).CRM_DB;
  if (!binding) throw new Error("CRM_DB binding is missing.");
  return binding;
}

function identity(account: Account) {
  return { id: account.id, employeeId: account.employee_id, name: account.name, role: { id: account.role_id, name: account.role_name, description: "", permissions: JSON.parse(account.permissions) as Permission[] } };
}

export async function allowLoginAttempt(db: Database, employeeId: string, address: string | null) {
  const now = Math.floor(Date.now() / 1000);
  await db.prepare("DELETE FROM crm_login_limits WHERE expires_at <= ?").bind(now).run();
  const buckets = [
    ...(address ? [{ key: "address:" + address, limit: 60 }] : []),
    { key: "employee:" + employeeId, limit: 12 },
  ];
  for (const bucket of buckets) {
    const result = await db.prepare(`
      INSERT INTO crm_login_limits (bucket, expires_at, attempts) VALUES (?, ?, 1)
      ON CONFLICT (bucket) DO UPDATE SET attempts = attempts + 1
      WHERE attempts < ?
      RETURNING attempts
    `).bind(await tokenHash(bucket.key), now + 300, bucket.limit).first<{ attempts: number }>();
    if (!result) return false;
  }
  return true;
}

export async function startEmployeeSession(db: Database, employeeId: string, password: string) {
  const account = await db.prepare(`
    ${selectAccount}, e.password_hash, e.password_salt
    ${joinRole} WHERE e.employee_id = ?
  `).bind(employeeId).first<Credential>();
  const salt = Buffer.from(account?.password_salt ?? "0".repeat(32), "hex");
  const expected = Buffer.from(account?.password_hash ?? "0".repeat(64), "hex");
  const actual = Buffer.from(await hashEmployeePassword(password, salt), "hex");
  const valid = actual.length === expected.length && timingSafeEqual(actual, expected);
  if (!account || !valid) return { error: "That ID or password doesn't match. Check and try again." };
  if (account.locked) return { error: "This account is locked. Contact your administrator." };
  if (account.status !== "Active") return { error: "This account is inactive. Contact your administrator." };

  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const now = Math.floor(Date.now() / 1000);
  await db.prepare("DELETE FROM crm_sessions WHERE expires_at <= ?").bind(now).run();
  await db.prepare("INSERT INTO crm_sessions (token_hash, employee_id, expires_at, session_version) VALUES (?, ?, ?, ?)")
    .bind(await tokenHash(token), account.id, now + sessionDuration, account.session_version).run();
  return { token, employee: identity(account) };
}

export async function readEmployeeSession(db: Database, token: string, permission?: Permission) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const account = await db.prepare(`
    ${selectAccount} ${joinRole}
    JOIN crm_sessions s ON s.employee_id = e.id
    WHERE s.token_hash = ? AND s.expires_at > ? AND s.session_version = e.session_version AND e.status = 'Active' AND e.locked = 0
  `).bind(await tokenHash(token), Math.floor(Date.now() / 1000)).first<Account>();
  if (!account) return null;
  const permissions: unknown = JSON.parse(account.permissions);
  if (permission && (!Array.isArray(permissions) || !permissions.includes(permission))) return null;
  return identity(account);
}

export async function endEmployeeSession(db: Database, token: string) {
  if (/^[a-f0-9]{64}$/.test(token)) {
    await db.prepare("DELETE FROM crm_sessions WHERE token_hash = ?").bind(await tokenHash(token)).run();
  }
}
