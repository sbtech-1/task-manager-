import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { allowLoginAttempt, employeeDatabase } from "@/lib/server/employee-session";
import { createPasswordLink, redeemPasswordLink } from "@/lib/server/password-links";
import { accountEmailEnabled, accountMailer } from "@/lib/server/account-mail";
import { hasSameOrigin } from "@/lib/server/request-origin";

const requestReset = z.object({ employeeId: z.string().trim().toUpperCase().regex(/^EMP\d{3,12}$/) });
const redeem = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: z.string().min(12).max(256) });
const respond = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return respond({ error: "Request origin is invalid." }, 403);
  const input = await request.json().catch(() => null);
  const reset = requestReset.safeParse(input);
  const redemption = redeem.safeParse(input);
  if (!reset.success && !redemption.success) return respond({ error: "Check the details and try again." }, 400);
  try {
    if (!await accountEmailEnabled()) {
      return respond({ error: "Contact your administrator for a temporary password." }, 503);
    }
    const db = await employeeDatabase();
    const address = request.headers.get("cf-connecting-ip");
    if (redemption.success) {
      if (!await allowLoginAttempt(db, address ?? "local", address, "password-redemption")) {
        return respond({ error: "Try again in a few minutes." }, 429);
      }
      return await redeemPasswordLink(db, redemption.data.token, redemption.data.password)
        ? respond({ updated: true })
        : respond({ error: "This password link is invalid or expired." }, 400);
    }
    if (!reset.success) return respond({ error: "Check the details and try again." }, 400);
    const { ctx } = await getCloudflareContext({ async: true });
    const mail = await accountMailer();
    if (!mail) {
      return respond({ error: "Email reset is unavailable. Contact your administrator." }, 503);
    }
    const { employeeId } = reset.data;
    if (await allowLoginAttempt(db, employeeId, address, "password-reset")) {
      ctx.waitUntil((async () => {
        const account = await db.prepare(`
          SELECT json_extract(profile, '$.email') AS email FROM crm_employees
          WHERE employee_id = ? AND status = 'Active' AND locked = 0
        `).bind(employeeId).first<{ email: string | null }>();
        if (!account?.email) return;
        const token = await createPasswordLink(db, employeeId, "reset", account.email);
        if (!token) return;
        await mail(account.email, employeeId, token, "reset");
      })().catch(() => console.error("Account reset delivery failed.")));
    }
    return respond({ accepted: true }, 202);
  } catch {
    return respond({ error: "Password service is unavailable." }, 503);
  }
}
