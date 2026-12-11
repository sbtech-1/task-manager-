import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { leadSources, leadStatuses, type Lead, type LeadActivity } from "@/lib/leads";
import { employeeDatabase, readEmployeeSession, sessionCookie } from "@/lib/server/employee-session";
import { hasSameOrigin } from "@/lib/server/request-origin";

const input = z.object({
  id: z.string().uuid().optional(),
  revision: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(120),
  company: z.string().trim().max(120),
  email: z.union([z.literal(""), z.string().email().max(254)]),
  phone: z.string().trim().max(40),
  source: z.enum(leadSources),
  status: z.enum(leadStatuses),
  ownerId: z.string().uuid().nullable(),
  followUp: z.union([z.literal(""), z.string().date()]),
  note: z.string().trim().max(2000),
}).refine(value => !!(value.email || value.phone), "Enter an email address or phone number.");

const response = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const error = (message: string, status: number) => response({ error: message }, status);
const columns = `l.id, l.name, l.company, l.email, l.phone, l.source, l.status, l.owner_id AS ownerId,
  e.name AS ownerName, l.follow_up AS followUp, l.revision,
  (SELECT name FROM crm_employees WHERE id = l.service_owner_id) AS serviceOwnerName,
  (SELECT id FROM crm_clients WHERE sales_lead_id = l.id) AS clientId,
  (SELECT billing_handoff_at FROM crm_clients WHERE sales_lead_id = l.id) AS billingHandoff,
  EXISTS(SELECT 1 FROM crm_clients c JOIN crm_service_activations a ON a.client_id = c.id WHERE c.sales_lead_id = l.id) AS activated,
  EXISTS(SELECT 1 FROM crm_clients c JOIN crm_service_activations a ON a.client_id = c.id
    JOIN crm_service_projects p ON p.activation_id = a.id WHERE c.sales_lead_id = l.id) AS projectCreated`;
const scope = "(? = 1 OR l.owner_id = ? OR (l.owner_id IS NULL AND l.created_by = ?))";
const intake = `e.status = 'Active' AND e.locked = 0 AND e.role_id <> 'User' AND
  EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Onboarding:Create')`;

async function withLeadAccess(request: NextRequest, action: (
  db: Awaited<ReturnType<typeof employeeDatabase>>,
  actor: NonNullable<Awaited<ReturnType<typeof readEmployeeSession>>>,
) => Promise<NextResponse>) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return error("Sign in to continue.", 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token);
    if (!actor) return error("Sign in to continue.", 401);
    if (!actor.role.permissions.includes("Leads:View")) return error("Your role cannot view leads.", 403);
    return await action(db, actor);
  } catch {
    return error("Leads are unavailable. Try again.", 503);
  }
}

export function GET(request: NextRequest) {
  return withLeadAccess(request, async (db, actor) => {
    const all = Number(actor.role.permissions.includes("Leads:Assign"));
    const id = request.nextUrl.searchParams.get("id");
    if (id) {
      const lead = await db.prepare(`
        SELECT ${columns} FROM crm_leads l LEFT JOIN crm_employees e ON e.id = l.owner_id
        WHERE l.id = ? AND ${scope}
      `).bind(id, all, actor.id, actor.id).first<Lead>();
      if (!lead) return error("Lead could not be found.", 404);
      const [activity, serviceOwners] = await Promise.all([db.prepare(`
        SELECT a.revision, e.name AS actorName, a.status, a.follow_up AS followUp, a.note,
          a.recorded_at AS recordedAt
        FROM crm_lead_activity a JOIN crm_employees e ON e.id = a.actor_id
        JOIN crm_leads l ON l.id = a.lead_id
        WHERE a.lead_id = ? AND ${scope} ORDER BY a.revision DESC LIMIT 50
      `).bind(id, all, actor.id, actor.id).all<LeadActivity>(),
      lead.status === "Won" && actor.role.permissions.includes("Leads:Edit") ? db.prepare(`
        SELECT e.id, e.name FROM crm_employees e JOIN crm_roles r ON e.role_id = r.id
        WHERE ${intake} AND EXISTS (SELECT 1 FROM json_each(e.profile, '$.departments') WHERE value = 'Service')
        ORDER BY e.name
      `).bind().all() : Promise.resolve({ results: [] })]);
      return response({ lead, activity: activity.results, serviceOwners: serviceOwners.results });
    }
    const [leads, owners] = await Promise.all([
      db.prepare(`
        SELECT ${columns} FROM crm_leads l LEFT JOIN crm_employees e ON e.id = l.owner_id
        WHERE ${scope} ORDER BY l.updated_at DESC, l.id
      `).bind(all, actor.id, actor.id).all<Lead>(),
      all ? db.prepare(`
        SELECT e.id, e.name FROM crm_employees e JOIN crm_roles r ON r.id = e.role_id
        WHERE e.status = 'Active' AND e.locked = 0
          AND EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Leads:View')
        ORDER BY e.name
      `).bind().all<{ id: string; name: string }>() : Promise.resolve({ results: [] }),
    ]);
    return response({ leads: leads.results, owners: owners.results });
  });
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return error("Request origin is invalid.", 403);
  return withLeadAccess(request, async (db, actor) => {
    const body = await request.json().catch(() => null);
    if (body?.action === "handoff") {
      const handoff = z.object({ id: z.string().uuid(), serviceOwnerId: z.string().uuid(), revision: z.number().int().positive() }).safeParse(body);
      if (!handoff.success) return error("Select a Service Manager.", 400);
      if (!actor.role.permissions.includes("Leads:Edit")) return error("Your role cannot hand off leads.", 403);
      const { id, serviceOwnerId, revision } = handoff.data;
      const saved = await db.prepare(`
        UPDATE crm_leads AS l SET service_owner_id = ?, handed_off_at = ?, updated_at = ?, updated_by = ?, revision = revision + 1,
          note = 'Handed off to Service'
        WHERE l.id = ? AND l.status = 'Won' AND l.revision = ? AND ${scope}
          AND NOT EXISTS (SELECT 1 FROM crm_clients WHERE sales_lead_id = l.id)
          AND EXISTS (SELECT 1 FROM crm_employees e JOIN crm_roles r ON e.role_id = r.id
            WHERE e.id = ? AND ${intake} AND EXISTS (SELECT 1 FROM json_each(e.profile, '$.departments') WHERE value = 'Service'))
        RETURNING id
      `).bind(serviceOwnerId, new Date().toISOString(), new Date().toISOString(), actor.id, id, revision,
        Number(actor.role.permissions.includes("Leads:Assign")), actor.id, actor.id, serviceOwnerId).first();
      return saved ? response({ id }) : error("The lead changed or the Service Manager is unavailable.", 409);
    }
    const result = input.safeParse(body);
    if (!result.success) return error("Check the lead details and enter an email address or phone number.", 400);
    const lead = result.data;
    const can = (permission: "Leads:Edit" | "Leads:Create" | "Leads:Assign") => actor.role.permissions.includes(permission);
    const assign = can("Leads:Assign");
    if (!can(lead.id ? "Leads:Edit" : "Leads:Create")) return error("Your role cannot save this lead.", 403);
    const current = lead.id ? await db.prepare(`
      SELECT l.owner_id AS ownerId FROM crm_leads l WHERE l.id = ? AND ${scope}
    `).bind(lead.id, Number(assign), actor.id, actor.id).first<{ ownerId: string | null }>() : null;
    if (lead.id && !current) return error("Lead could not be found.", 404);
    const owner = assign ? lead.ownerId : current ? current.ownerId : actor.id;
    if (assign && owner && owner !== current?.ownerId) {
      const available = await db.prepare(`
        SELECT e.id FROM crm_employees e JOIN crm_roles r ON r.id = e.role_id
        WHERE e.id = ? AND e.status = 'Active' AND e.locked = 0
          AND EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Leads:View')
      `).bind(owner).first();
      if (!available) return error("Select an active employee with lead access.", 400);
    }
    const id = lead.id ?? crypto.randomUUID();
    const fields = [lead.name, lead.company, lead.email, lead.phone, lead.source, lead.status,
      owner ?? "", lead.followUp, lead.note, actor.id, new Date().toISOString()] as const;
    if (lead.id) {
      const saved = await db.prepare(`
        UPDATE crm_leads AS l SET name = ?, company = ?, email = ?, phone = ?, source = ?, status = ?,
          owner_id = NULLIF(?, ''), follow_up = ?, note = ?, updated_by = ?, updated_at = ?, revision = revision + 1,
          service_owner_id = CASE WHEN ? = 'Won' THEN service_owner_id END,
          handed_off_at = CASE WHEN ? = 'Won' THEN handed_off_at END
        WHERE l.id = ? AND l.revision = ? AND ${scope}
          AND (? = 'Won' OR NOT EXISTS (SELECT 1 FROM crm_clients WHERE sales_lead_id = l.id)) RETURNING id
      `).bind(...fields, lead.status, lead.status, id, lead.revision ?? 0, Number(assign), actor.id, actor.id, lead.status).first();
      if (!saved) return error("This lead has changed. Reopen it and try again.", 409);
    } else {
      await db.prepare(`
        INSERT INTO crm_leads (name, company, email, phone, source, status, owner_id, follow_up,
          note, updated_by, updated_at, id, created_by)
        VALUES (?, ?, ?, ?, ?, ?, NULLIF(?, ''), ?, ?, ?, ?, ?, ?)
      `).bind(...fields, id, actor.id).run();
    }
    return response({ id }, lead.id ? 200 : 201);
  });
}
