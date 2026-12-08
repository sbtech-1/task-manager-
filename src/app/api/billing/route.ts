import { NextRequest, NextResponse } from "next/server";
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
    reference: z.string().trim().min(1).max(120) }),
  z.object({ action: z.literal("invoice"), clientId: identifier, paymentId: identifier }),
  z.object({ action: z.literal("activate"), clientId: identifier, invoiceId: identifier }),
]);
const json = (value: unknown, status = 200) => NextResponse.json(value, { status, headers: { "Cache-Control": "no-store" } });

async function handle(request: NextRequest) {
  const read = request.method === "GET";
  if (!read && !hasSameOrigin(request)) return json({ error: "Request origin is invalid." }, 403);
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return json({ error: "Sign in to continue." }, 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token);
    if (!actor) return json({ error: "Sign in to continue." }, 401);
    const canView = actor.role.permissions.includes("Billing:View");
    const canViewActivation = actor.role.permissions.includes("Account Activation:View");
    if (!canView && !canViewActivation) return json({ error: "Billing access is restricted." }, 403);
    const change = read ? null : changes.safeParse(await request.json().catch(() => null));
    if (change && !change.success) return json({ error: "Check the billing details." }, 400);
    const input = change?.data;
    const id = identifier.safeParse(input?.clientId ?? request.nextUrl.searchParams.get("clientId"));
    if (!id.success) return json({ error: "Choose a client." }, 400);
    const row = await db.prepare("SELECT record FROM crm_clients WHERE id = ? AND (? = 1 OR owner_id = ?)")
      .bind(id.data, Number(actor.role.id === "Admin"), actor.id).first<{ record: string }>();
    if (!row) return json({ error: "Client could not be found." }, 404);
    const client = JSON.parse(row.record) as Client;
    if (!input) {
      const [payments, activations, eligible] = await Promise.all([
        canView ? db.prepare(`
          SELECT p.id, p.service, p.amount_minor AS amountMinor, p.paid_on AS paidOn, p.reference,
            i.id AS invoiceId, i.issued_at AS issuedAt, i.customer_name AS customerName
          FROM crm_payments p LEFT JOIN crm_invoices i ON i.payment_id = p.id
          WHERE p.client_id = ? ORDER BY p.paid_on DESC, p.id
        `).bind(client.id).all() : Promise.resolve({ results: [] }),
        canViewActivation ? db.prepare(`
          SELECT id, service, activated_at AS activatedAt FROM crm_activations
          WHERE client_id = ? ORDER BY activated_at DESC
        `).bind(client.id).all() : Promise.resolve({ results: [] }),
        canViewActivation ? db.prepare(`
          SELECT i.id AS invoiceId, p.service FROM crm_invoices i
          JOIN crm_payments p ON p.id = i.payment_id
          WHERE p.client_id = ? AND NOT EXISTS (
            SELECT 1 FROM crm_activations a WHERE a.client_id = p.client_id AND a.service = p.service
          ) ORDER BY i.issued_at DESC
        `).bind(client.id).all() : Promise.resolve({ results: [] }),
      ]);
      return json({ payments: payments.results, activations: activations.results, eligible: eligible.results });
    }
    const permissions = actor.role.permissions;
    const newId = crypto.randomUUID();
    const now = new Date().toISOString();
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
        INSERT INTO crm_payments (id,client_id,service,amount_minor,paid_on,reference,recorded_by)
        SELECT ?,c.id,?,?,?,?,? FROM crm_clients c WHERE c.id = ?
        AND EXISTS (SELECT 1 FROM json_each(c.record, '$.bundle.services') WHERE value = ?)
        ON CONFLICT(client_id,service,reference) DO NOTHING RETURNING id
      `).bind(newId, input.service, input.amountMinor, input.paidOn, input.reference, actor.id, client.id, input.service).first();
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
      INSERT INTO crm_activations (id,client_id,service,invoice_id,activated_at,activated_by)
      SELECT ?,p.client_id,p.service,i.id,?,? FROM crm_invoices i JOIN crm_payments p ON p.id = i.payment_id
      WHERE i.id = ? AND p.client_id = ?
      ON CONFLICT(client_id,service) DO NOTHING RETURNING id
    `).bind(newId, now, actor.id, input.invoiceId, client.id).first();
    return saved ? json({ id: newId }, 201) : json({ error: "Invoice is unavailable or this service is already active." }, 409);
  } catch {
    return json({ error: "Billing is temporarily unavailable." }, 503);
  }
}
export const GET = handle;
export const POST = handle;
