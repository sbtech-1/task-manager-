import { createHash, randomBytes } from "node:crypto";
import { hashEmployeePassword, type Database } from "./employee-session";

type Purpose = "setup" | "reset";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const now = () => Math.floor(Date.now() / 1000);

// The caller must verify the delivery address and authorize setup before issuing a link.
export async function createPasswordLink(db: Database, employeeId: string, purpose: Purpose, email: string) {
  const token = randomBytes(32).toString("hex");
  const account = await db.prepare(`
    INSERT INTO crm_password_links (token_hash, employee_id, session_version, purpose, expires_at)
    SELECT ?, id, session_version, ?, ? FROM crm_employees
    WHERE employee_id = ? AND locked = 0 AND status = ? AND json_extract(profile, '$.email') = ?
      AND (status = 'Active' OR setup_approved_by IS NOT NULL)
    RETURNING employee_id
  `).bind(digest(token), purpose, now() + 900, employeeId, purpose === "setup" ? "Invited" : "Active", email)
    .first<{ employee_id: string }>();
  return account ? token : null;
}

export async function redeemPasswordLink(db: Database, token: string, password: string) {
  if (!/^[a-f0-9]{64}$/.test(token) || password.length < 12 || password.length > 256) return false;
  const tokenHash = digest(token);
  const link = await db.prepare(`
    SELECT l.employee_id FROM crm_password_links l JOIN crm_employees e ON e.id = l.employee_id
    WHERE l.token_hash = ? AND l.expires_at > ? AND l.session_version = e.session_version
      AND e.locked = 0 AND e.status = CASE l.purpose WHEN 'setup' THEN 'Invited' ELSE 'Active' END
      AND (l.purpose = 'reset' OR e.setup_approved_by IS NOT NULL)
  `).bind(tokenHash, now()).first<{ employee_id: string }>();
  if (!link) return false;

  const salt = randomBytes(16);
  const passwordHash = await hashEmployeePassword(password, salt);
  // Changing the version in the same write invalidates this link, sibling links and old sessions.
  const updated = await db.prepare(`
    UPDATE crm_employees SET password_hash = ?, password_salt = ?, status = 'Active',
      session_version = session_version + 1
    WHERE id = ? AND locked = 0 AND EXISTS (
      SELECT 1 FROM crm_password_links l
      WHERE l.token_hash = ? AND l.expires_at > ? AND l.employee_id = crm_employees.id
        AND l.session_version = crm_employees.session_version
        AND crm_employees.status = CASE l.purpose WHEN 'setup' THEN 'Invited' ELSE 'Active' END
        AND (l.purpose = 'reset' OR crm_employees.setup_approved_by IS NOT NULL)
    )
    RETURNING id
  `).bind(passwordHash, salt.toString("hex"), link.employee_id, tokenHash, now()).first<{ id: string }>();
  return !!updated;
}
