import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { documents } from "@/lib/clientIntake";
import { documentStatuses, validDriveUrl } from "@/lib/documentStatus";
import { clientFormSchema } from "@/components/clients/clientFormSchema";
import type { Client } from "@/types";
import { bundleEndDate, bundleServices, clientStatuses, marketplaces, repeatOptions } from "@/lib/onboarding";
import { employeeDatabase, readEmployeeSession, sessionCookie } from "@/lib/server/employee-session";
import { hasSameOrigin } from "@/lib/server/request-origin";

const input = z.object({
  name: z.string().trim().min(2).max(120),
  accountManagerId: z.string().uuid(),
  marketplaces: z.array(z.enum(marketplaces)).max(marketplaces.length),
  onboardingDate: z.string().date(),
  bundle: z.object({
    services: z.array(z.enum(bundleServices)).min(1).max(bundleServices.length),
    startDate: z.string().date(),
    validityMonths: z.union([z.literal(1), z.literal(3), z.literal(6), z.literal(12)]),
  }).nullable(),
  reminder: z.object({
    date: z.string().date(),
    note: z.string().max(2000),
    repeat: z.enum(repeatOptions),
  }).nullable(),
  intake: clientFormSchema.pick({
    salesChannel: true, totalTurnover: true, marketplaceTurnover: true, d2cTurnover: true,
    offlineTurnover: true, contactName: true, mobile: true, whatsapp: true, designation: true,
    address: true, additionalContacts: true, email: true, city: true, category: true, gst: true,
    sellsOn: true, monthlySales: true, productCount: true, documentsReady: true,
    otherDocuments: true, notes: true,
  }).extend({
    brandNames: z.array(z.string().max(120)).max(10),
    businessType: clientFormSchema.shape.businessType.optional(),
    growOn: z.array(z.enum(marketplaces)).max(marketplaces.length),
    paymentReceipt: clientFormSchema.shape.paymentReceipt.transform(value => value ?? undefined),
    confirmedAt: z.string().datetime(),
  }).optional(),
  documents: clientFormSchema.shape.documentDetails.optional(),
});
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function withClientAccess(request: NextRequest, action: (
  db: Awaited<ReturnType<typeof employeeDatabase>>,
  actor: NonNullable<Awaited<ReturnType<typeof readEmployeeSession>>>,
) => Promise<NextResponse>) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return json({ error: "Sign in to continue." }, 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token);
    if (!actor) return json({ error: "Sign in to continue." }, 401);
    return await action(db, actor);
  } catch {
    return json({ error: "Client records are unavailable. Try again." }, 503);
  }
}

export function GET(request: NextRequest) {
  return withClientAccess(request, async (db, actor) => {
    const permissions = actor.role.permissions;
    const canView = permissions.includes("Onboarding:View") ||
      permissions.includes("Billing:View") || permissions.includes("Account Activation:View");
    if (!canView) return json({ clients: [] });
    const rows = await db.prepare(`
      SELECT record FROM crm_clients WHERE (? = 1 OR owner_id = ?) ORDER BY created_at DESC
    `).bind(Number(actor.role.id === "Admin"), actor.id).all<{ record: string }>();
    return json({ clients: rows.results.map(row => JSON.parse(row.record) as Client) });
  });
}

export function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return Promise.resolve(json({ error: "Request origin is invalid." }, 403));
  return withClientAccess(request, async (db, actor) => {
    if (!actor.role.permissions.includes("Onboarding:Create")) return json({ error: "Your role cannot register clients." }, 403);
    const body = await request.text();
    if (new TextEncoder().encode(body).length > 1_750_000) return json({ error: "Client details are too large." }, 413);
    const parsed = input.safeParse(parseBody(body));
    if (!parsed.success) return json({ error: "Check the company name, account manager and dates." }, 400);
    const data = parsed.data;
    if (data.accountManagerId !== actor.id && !actor.role.permissions.includes("Onboarding:Assign")) {
      return json({ error: "Your role cannot assign clients to another employee." }, 403);
    }
    const manager = await db.prepare("SELECT id FROM crm_employees WHERE id = ? AND status = 'Active' AND locked = 0")
      .bind(data.accountManagerId).first();
    if (!manager) return json({ error: "Select an active account manager." }, 400);
    const { intake, ...details } = data;
    const client: Client = {
      ...details,
      intake: intake && { ...intake, businessType: intake.businessType || undefined },
      bundle: data.bundle && { ...data.bundle, endDate: bundleEndDate(data.bundle.startDate, data.bundle.validityMonths) },
      id: crypto.randomUUID(),
      status: "New",
      tasks: [],
      createdAt: new Date().toISOString(),
    };
    const saved = await db.prepare(`
      INSERT INTO crm_clients (id, name, owner_id, record, created_at)
      VALUES (?, ?, ?, ?, ?) ON CONFLICT(name) DO NOTHING RETURNING id
    `).bind(client.id,client.name,client.accountManagerId,JSON.stringify(client),client.createdAt).first();
    return saved ? json({ id: client.id }, 201) : json({ error: "A client with this name already exists." }, 409);
  });
}

const statusChange = z.object({ id: z.string().uuid(), status: z.enum(clientStatuses) });
const documentChange = z.object({
  id: z.string().uuid(),
  key: z.enum([documents[0].id, ...documents.slice(1).map(item => item.id)]),
  document: z.object({
    status: z.enum(documentStatuses),
    driveUrl: z.string().max(2048).refine(validDriveUrl).optional(),
  }),
});
const changeInput = z.union([documentChange, statusChange]);

export function PATCH(request: NextRequest) {
  if (!hasSameOrigin(request)) return Promise.resolve(json({ error: "Request origin is invalid." }, 403));
  return withClientAccess(request, async (db, actor) => {
    const change = changeInput.safeParse(await request.json().catch(() => null));
    if (!change.success) return json({ error: "Check the client status or document details." }, 400);
    const data = change.data;
    const id = data.id;
    const ownerScope = Number(actor.role.id === "Admin");
    if ("document" in data) {
      if (!actor.role.permissions.includes("Onboarding:Edit")) return json({ error: "Your role cannot edit client documents." }, 403);
      const updated = await db.prepare(`
        UPDATE crm_clients SET record = json_set(
          record, '$.documents', json_set(COALESCE(json_extract(record, '$.documents'), '{}'), ?, json(?))
        ) WHERE id = ? AND (? = 1 OR owner_id = ?) RETURNING id
      `).bind("$." + data.key, JSON.stringify(data.document), id, ownerScope, actor.id).first();
      return updated ? json({ id }) : json({ error: "Client could not be found." }, 404);
    }
    const { status } = data;
    const permissions = actor.role.permissions;
    const canEdit = status === "Live" ? permissions.includes("Account Activation:Edit") : permissions.includes("Onboarding:Edit");
    if (!canEdit) return json({ error: "Your role cannot change this client status." }, 403);
    const updated = await db.prepare(`
      UPDATE crm_clients SET record = json_set(record, '$.status', ?)
      WHERE id = ? AND (? = 1 OR owner_id = ?) RETURNING id
    `).bind(status, id, Number(actor.role.id === "Admin"), actor.id).first();
    return updated ? json({ id }) : json({ error: "Client could not be found." }, 404);
  });
}

function parseBody(body: string): unknown {
  try { return JSON.parse(body); } catch { return null; }
}
