import { getCloudflareContext } from "@opennextjs/cloudflare";

type MailEnv = {
  ACCOUNT_MAIL?: { send(message: { from: string; to: string; subject: string; text: string }): Promise<unknown> };
  ACCOUNT_MAIL_FROM?: string;
  ACCOUNT_LINK_ORIGIN?: string;
  ACCOUNT_RESEND_API_KEY?: string;
  ACCOUNT_MAIL_TEST_RECIPIENT?: string;
  ACCOUNT_EMAIL_ENABLED?: string;
};

export async function accountEmailEnabled() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as MailEnv).ACCOUNT_EMAIL_ENABLED === "true";
}

export async function accountMailer() {
  const { env } = await getCloudflareContext({ async: true });
  const {
    ACCOUNT_MAIL, ACCOUNT_MAIL_FROM, ACCOUNT_LINK_ORIGIN, ACCOUNT_RESEND_API_KEY,
    ACCOUNT_MAIL_TEST_RECIPIENT,
  } = env as MailEnv;
  if ((env as MailEnv).ACCOUNT_EMAIL_ENABLED !== "true") return null;
  if ((!ACCOUNT_MAIL && !ACCOUNT_RESEND_API_KEY) || !ACCOUNT_MAIL_FROM || !ACCOUNT_LINK_ORIGIN) return null;
  const origin = new URL(ACCOUNT_LINK_ORIGIN);
  if (origin.protocol !== "https:") return null;

  return async (email: string, employeeId: string, token: string, purpose: "setup" | "reset") => {
    if (ACCOUNT_MAIL_TEST_RECIPIENT && email.toLowerCase() !== ACCOUNT_MAIL_TEST_RECIPIENT.trim().toLowerCase()) {
      throw new Error("Account email recipient is outside the staging allowlist.");
    }
    const link = new URL("/forgot-password", origin);
    link.hash = token;
    const action = purpose === "setup" ? "set up" : "reset";
    const message = {
      from: ACCOUNT_MAIL_FROM,
      to: email,
      subject: purpose === "setup" ? "Set up your Sellers Buddy account" : "Reset your Sellers Buddy password",
      text: `Employee ID: ${employeeId}\n\nOpen this link within 15 minutes to ${action} your password:\n${link}\n\nIf you did not expect this message, disregard it.`,
    };
    if (ACCOUNT_MAIL) {
      await ACCOUNT_MAIL.send(message);
      return;
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCOUNT_RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });
    if (!response.ok) throw new Error("Account email delivery failed.");
  };
}
