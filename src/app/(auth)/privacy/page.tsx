import { LegalPage } from "@/components/auth/LegalPage";

export const metadata = { title: "Privacy Notice" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Notice">
      <p>This notice explains how Sellers Buddy CRM handles information when you sign in, use the workspace, or contact us about your account or privacy.</p>

      <h2>1. Information handled in the workspace</h2>
      <p>Sellers Buddy CRM supports employee access, client onboarding, project coordination, and task management. The application uses your employee ID and assigned role to display your workspace. Information entered into the workspace may include client contact and business details, task notes, and attachments. While this deployment uses browser-session storage for workspace records, use fictional or anonymized information for testing.</p>

      <h2>2. What stays in your browser</h2>
      <p>In the current deployment, your sign-in session and workspace changes are stored in browser session storage. Closing the session or clearing browser storage can remove those changes. Your theme preference can persist across visits. If you select Remember this device, the feature saves only your last employee ID in the browser.</p>

      <h2>3. Hosting and external links</h2>
      <p>Cloudflare hosts the application and may process technical request information to deliver it. When you follow links to the Sellers Buddy website or social profiles, the destination site’s privacy practices apply.</p>

      <h2>4. Privacy questions and requests</h2>
      <p>Email <a href="mailto:info@sellersbuddy.in">info@sellersbuddy.in</a> to ask about your information, request a correction or deletion, or report information entered by mistake. Include the page and a brief description of the issue. Keep passwords and confidential records out of your message.</p>
    </LegalPage>
  );
}
