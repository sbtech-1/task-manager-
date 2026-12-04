import { LegalPage } from "@/components/auth/LegalPage";

export const metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <p>These terms apply to access to Sellers Buddy CRM for authorized work, including client onboarding, project coordination, and task management.</p>

      <h2>1. Account access</h2>
      <p>Use the account assigned to you and keep your credentials private. Work within the access assigned to your role. If you see records or controls you did not expect to access, tell your workspace administrator.</p>

      <h2>2. Acceptable use</h2>
      <p>Access and handle client or employee information only when authorized to do so for your work. During testing, use fictional or anonymized records and files. Do not bypass access controls, disrupt the workspace, or copy or distribute material you are not authorized to share.</p>

      <h2>3. Availability and records</h2>
      <p>Features may change or be temporarily unavailable. In the current deployment, browser-session records may reset. Use the systems approved by your organization for official business records and payments until your administrator authorizes the CRM for those purposes.</p>

      <h2>4. External services and agreements</h2>
      <p>External sites have their own terms. Any commercial services provided by Sellers Buddy are governed by the applicable agreement for those services.</p>

      <h2>5. Support</h2>
      <p>Contact your workspace administrator or email <a href="mailto:info@sellersbuddy.in">info@sellersbuddy.in</a>. Include your employee ID, the page you were on and the message you saw. Never share your password.</p>
    </LegalPage>
  );
}
