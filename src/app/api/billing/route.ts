import { NextRequest, NextResponse } from "next/server";
import { canAccessBilling } from "@/lib/access";
import { z } from "zod";
import { bundleEndDate, bundleServices } from "@/lib/onboarding";
import { employeeDatabase, readEmployeeSession, sessionCookie } from "@/lib/server/employee-session";
import { hasSameOrigin } from "@/lib/server/request-origin";
import type { Client } from "@/types";

const identifier = z.string().uuid();
const changes = z.discriminatedUnion("action", [
  z.object({ action: z.literal("bundle"), clientId: identifier,
    services: z.array(z.enum(bundleServices)).min(1).max(bundleServices.length),
    startDate: z.string().date(), validityMonths: z.union([z.literal(1), z.literal(3), z.literal(6), z.literal(12)]) }),
  z.object({ action: z.literal("payment"), clientId: identifier, service: z.enum(bundleServices),
    amountMinor: z.number().int().min(1).max(100_000_000_00), paidOn: z.string().date(),
    reference: z.string().trim().min(1).max(120), advancePayment: z.boolean().optional() }),
  z.object({ action: z.literal("invoice"), clientId: identifier, paymentId: identifier }),
  z.object({ action: z.literal("terms"), clientId: identifier, service: z.enum(bundleServices),
    totalMinor: z.number().int().min(1).max(100_000_000_00), dueOn: z.string().date(),
    earlyWorkReason: z.string().trim().min(5).max(500).nullable() }),
  z.object({ action: z.literal("activate"), clientId: identifier, service: z.enum(bundleServices) }),
]);
const json = (value: unknown, status = 200) => NextResponse.json(value, { status, headers: { "Cache-Control": "no-store" } });
const eligibleServices = `
  SELECT c.id AS client_id, service.value AS service, b.outstanding_minor,
    (SELECT i.id FROM crm_invoices i JOIN crm_payments p ON p.id = i.payment_id
      WHERE p.client_id = c.id AND p.service = service.value ORDER BY i.issued_at DESC, i.id LIMIT 1) AS invoice_id,
    CASE WHEN b.outstanding_minor > 0 THEN b.early_work_reason END AS reason,
    CASE WHEN b.outstanding_minor > 0 THEN b.early_work_approved_by END AS approved_by
  FROM crm_clients c JOIN json_each(c.record, '$.bundle.services') service
  LEFT JOIN crm_service_balances b ON b.client_id = c.id AND b.service = service.value
  WHERE c.id = ? AND NOT EXISTS (
    SELECT 1 FROM crm_service_activations a WHERE a.client_id = c.id AND a.service = service.value
  )
`;
const eligibleWhere = "(reason IS NOT NULL OR outstanding_minor = 0 OR (outstanding_minor IS NULL AND invoice_id IS NOT NULL))";

async function handle(request: NextRequest) {
  const read = request.method === "GET";
  if (!read && !hasSameOrigin(request)) return json({ error: "Request origin is invalid." }, 403);
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return json({ error: "Sign in to continue." }, 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token);
    if (!actor) return json({ error: "Sign in to continue." }, 401);
    if (!canAccessBilling(actor.role.id)) return json({ error: "Billing & Activation is restricted to administrators and authorized managers." }, 403);
    const canView = actor.role.permissions.includes("Billing:View");
    const canViewActivation = actor.role.permissions.includes("Account Activation:View");
    if (!canView && !canViewActivation) return json({ error: "Billing access is restricted." }, 403);
    const change = read ? null : changes.safeParse(await request.json().catch(() => null));
    if (change && !change.success) return json({ error: "Check the billing details." }, 400);
    const input = change?.data;
    if (read && request.nextUrl.searchParams.get("view") === "outstanding") {
      if (!canView) return json({ error: "Billing access is restricted." }, 403);
      const balances = await db.prepare(`
        SELECT c.id AS clientId, c.name AS clientName, b.service, b.outstanding_minor AS outstandingMinor,
          b.due_on AS dueOn, b.due_on < date('now', '+05:30') AS overdue
        FROM crm_service_balances b JOIN crm_clients c ON c.id = b.client_id
        WHERE b.outstanding_minor > 0 AND (? = 1 OR c.owner_id = ?)
        ORDER BY b.due_on, c.name, b.service LIMIT 100
      `).bind(Number(actor.role.id === "Admin"), actor.id).all();
      return json(balances.results);
    }
    const id = identifier.safeParse(input?.clientId ?? request.nextUrl.searchParams.get("clientId"));
    if (!id.success) return json({ error: "Choose a client." }, 400);
    const row = await db.prepare("SELECT record FROM crm_clients WHERE id = ? AND (? = 1 OR owner_id = ?)")
      .bind(id.data, Number(actor.role.id === "Admin"), actor.id).first<{ record: string }>();
    if (!row) return json({ error: "Client could not be found." }, 404);
    const client = JSON.parse(row.record) as Client;
    if (!input) {
      const [payments, activations, eligible, balances] = await Promise.all([
        canView ? db.prepare(`
          SELECT p.id, p.service, p.amount_minor AS amountMinor, p.paid_on AS paidOn, p.reference,
            i.id AS invoiceId, i.issued_at AS issuedAt, i.customer_name AS customerName
          FROM crm_payments p LEFT JOIN crm_invoices i ON i.payment_id = p.id
          WHERE p.client_id = ? ORDER BY p.paid_on DESC, p.id
        `).bind(client.id).all() : Promise.resolve({ results: [] }),
        canViewActivation ? db.prepare(`
          SELECT a.id, a.service, a.activated_at AS activatedAt, p.id AS projectId FROM crm_service_activations a
          LEFT JOIN crm_service_projects p ON p.activation_id = a.id
          WHERE a.client_id = ? ORDER BY a.activated_at DESC
        `).bind(client.id).all() : Promise.resolve({ results: [] }),
        canViewActivation ? db.prepare(`
          SELECT service FROM (${eligibleServices}) WHERE ${eligibleWhere} ORDER BY service
        `).bind(client.id).all() : Promise.resolve({ results: [] }),
        canView ? db.prepare(`
          SELECT b.service, b.total_minor AS totalMinor, b.received_minor AS receivedMinor,
            b.outstanding_minor AS outstandingMinor, b.payment_status AS paymentStatus, b.due_on AS dueOn,
            b.early_work_reason AS earlyWorkReason, e.name AS approvedBy,
            COALESCE((SELECT SUM(p.amount_minor) FROM crm_payments p
              WHERE p.client_id = b.client_id AND p.service = b.service
                AND COALESCE(p.advance_payment, a.id IS NULL OR p.paid_on < date(a.activated_at, '+05:30'))), 0) AS advanceMinor,
            b.outstanding_minor > 0 AND b.due_on < date('now', '+05:30') AS overdue
          FROM crm_service_balances b LEFT JOIN crm_employees e ON e.id = b.early_work_approved_by
          LEFT JOIN crm_service_activations a ON a.client_id = b.client_id AND a.service = b.service
          WHERE b.client_id = ? ORDER BY b.service
        `).bind(client.id).all() : Promise.resolve({ results: [] }),
      ]);
      return json({ payments: payments.results, activations: activations.results, eligible: eligible.results, balances: balances.results });
    }
    const permissions = actor.role.permissions;
    const newId = crypto.randomUUID();
    const now = new Date().toISOString();
    if (input.action === "terms") {
      if (!canView || !permissions.includes("Billing:Edit")) return json({ error: "Your role cannot edit payment terms." }, 403);
      const mayApprove = permissions.includes("Account Activation:Create");
      if (input.earlyWorkReason && !mayApprove) {
        return json({ error: "Your role cannot approve work before full payment." }, 403);
      }
      const saved = await db.prepare(`
        INSERT INTO crm_service_terms (client_id, service, total_minor, due_on, early_work_reason, early_work_approved_by)
        SELECT c.id, ?, ?, ?, NULLIF(?, ''), NULLIF(?, '') FROM crm_clients c WHERE c.id = ?
          AND EXISTS (SELECT 1 FROM json_each(c.record, '$.bundle.services') WHERE value = ?)
        ON CONFLICT(client_id, service) DO UPDATE SET total_minor = excluded.total_minor,
          due_on = excluded.due_on,
          early_work_reason = CASE WHEN ? THEN excluded.early_work_reason ELSE crm_service_terms.early_work_reason END,
          early_work_approved_by = CASE WHEN ? THEN excluded.early_work_approved_by ELSE crm_service_terms.early_work_approved_by END
        RETURNING client_id
      `).bind(input.service, input.totalMinor, input.dueOn, input.earlyWorkReason ?? "",
        input.earlyWorkReason ? actor.id : "", client.id, input.service, Number(mayApprove), Number(mayApprove)).first();
      return saved ? json({ id: client.id }) : json({ error: "Choose a service from the client bundle." }, 400);
    }
    if (input.action === "bundle") {
      if (!canView || !permissions.includes("Billing:Edit")) return json({ error: "Your role cannot configure service bundles." }, 403);
      const bundle = {
        services: [...new Set(input.services)], startDate: input.startDate, validityMonths: input.validityMonths,
        endDate: bundleEndDate(input.startDate, input.validityMonths),
      };
      const updated = await db.prepare(`
        UPDATE crm_clients SET record = json_set(record, '$.bundle', json(?))
        WHERE id = ? AND NOT EXISTS (SELECT 1 FROM crm_payments WHERE client_id = ?) RETURNING id
      `).bind(JSON.stringify(bundle), client.id, client.id).first();
      return updated ? json({ id: client.id }) : json({ error: "The bundle is locked after a payment is recorded." }, 409);
    }
    if (input.action === "payment") {
      if (!canView || !permissions.includes("Billing:Create")) return json({ error: "Your role cannot record payments." }, 403);
      if (!client.bundle?.services.includes(input.service)) return json({ error: "Choose a service from the client bundle." }, 400);
      const saved = await db.prepare(`
        INSERT INTO crm_payments (id,client_id,service,amount_minor,paid_on,reference,recorded_by,advance_payment)
        SELECT ?,c.id,?,?,?,?,?,COALESCE(NULLIF(?, -1), NOT EXISTS (
          SELECT 1 FROM crm_service_activations a WHERE a.client_id = c.id AND a.service = ?
        )) FROM crm_clients c WHERE c.id = ?
        AND EXISTS (SELECT 1 FROM json_each(c.record, '$.bundle.services') WHERE value = ?)
        ON CONFLICT(client_id,service,reference) DO NOTHING RETURNING id
      `).bind(newId, input.service, input.amountMinor, input.paidOn, input.reference, actor.id,
        input.advancePayment === undefined ? -1 : Number(input.advancePayment), input.service, client.id, input.service).first();
      return saved ? json({ id: newId }, 201) : json({ error: "This payment reference is already recorded for this service." }, 409);
    }
    if (input.action === "invoice") {
      if (!canView || !permissions.includes("Billing:Create")) return json({ error: "Your role cannot create invoices." }, 403);
      const saved = await db.prepare(`
        INSERT INTO crm_invoices (id,payment_id,customer_name,issued_at,created_by)
        SELECT ?,id,?,?,? FROM crm_payments WHERE id = ? AND client_id = ?
        ON CONFLICT(payment_id) DO NOTHING RETURNING id
      `).bind(newId, client.name, now, actor.id, input.paymentId, client.id).first();
      return saved ? json({ id: newId }, 201) : json({ error: "Payment is unavailable or already has an invoice." }, 409);
    }
    if (!canViewActivation || !permissions.includes("Account Activation:Create")) {
      return json({ error: "Your role cannot activate services." }, 403);
    }
    const saved = await db.prepare(`
      INSERT INTO crm_service_activations (id,client_id,service,invoice_id,activated_at,activated_by,
        early_work_reason,early_work_approved_by)
      SELECT ?,client_id,service,invoice_id,?,?,reason,approved_by
      FROM (${eligibleServices}) WHERE service = ? AND ${eligibleWhere}
      ON CONFLICT(client_id,service) DO NOTHING RETURNING id
    `).bind(newId, now, actor.id, client.id, input.service).first();
    return saved ? json({ id: newId }, 201) : json({ error: "Check payment or early-work approval for this service." }, 409);
  } catch {
    return json({ error: "Billing is temporarily unavailable." }, 503);
  }
}
export const GET = handle;
export const POST = handle;
