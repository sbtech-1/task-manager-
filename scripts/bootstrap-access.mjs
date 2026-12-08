import { scryptSync, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import ts from "typescript";

const password = process.env.SB_BOOTSTRAP_PASSWORD;
if (!password || password.length < 12 || password.length > 256) {
  throw new Error("Set SB_BOOTSTRAP_PASSWORD to a unique password between 12 and 256 characters.");
}
const source = readFileSync(new URL("../src/lib/access.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { initialRoles } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const sql = value => "'" + String(value).replaceAll("'", "''") + "'";
for (const role of initialRoles) {
  console.log(`INSERT INTO crm_roles (id, name, description, permissions) VALUES (${[role.id, role.name, role.description, JSON.stringify(role.permissions)].map(sql).join(", ")}) ON CONFLICT (id) DO NOTHING;`);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 32, { N: 16_384, r: 8, p: 5 }).toString("hex");
const profile = JSON.stringify({ invitedDate: new Date().toISOString(), departments: [] });
const account = [randomUUID(), "EMP001", "Workspace Administrator", "Admin", "Active", profile, hash, salt.toString("hex")];
console.log(`INSERT INTO crm_employees (id, employee_id, name, role_id, status, profile, password_hash, password_salt) VALUES (${account.map(sql).join(", ")}) ON CONFLICT (employee_id) DO NOTHING;`);
