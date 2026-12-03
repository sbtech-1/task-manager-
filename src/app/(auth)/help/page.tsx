import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { HelpAccordion } from "@/components/auth/HelpAccordion";
import { HelpContact } from "@/components/auth/HelpContact";

export const metadata = { title: "Help" };

export default function HelpPage() {
  const name = process.env.NEXT_PUBLIC_CRM_NAME || "Sellers Buddy";

  return (
    <AuthShell name={name} help>
      <section className="help-content" aria-labelledby="help-heading">
        <p className="help-eyebrow">Help center</p>
        <h1 id="help-heading">Help with Sellers Buddy</h1>
        <p className="help-intro">Get into your workspace and find the right place to continue.</p>
        <div className="help-list">
          <HelpAccordion title="Account access" items={[
            {
              question: "I can’t sign in",
              description: "Employee ID, password, Caps Lock",
              icon: "key",
              answer: <>
                <ol className="help-steps">
                  <li>Use the Employee ID and password issued by your administrator.</li>
                  <li>Check for extra spaces in your ID.</li>
                  <li>Make sure Caps Lock is off.</li>
                </ol>
                <Link href="/forgot-password" className="auth-text-button">Password reset help</Link>
              </>,
            },
            {
              question: "My account is inactive or locked",
              description: "Ask your administrator to restore access",
              icon: "lock",
              answer: <p>Ask your administrator to check your account status. Share your Employee ID and the message you see. Keep your password private.</p>,
            },
          ]} />
          <HelpAccordion title="Using the workspace" items={[
            {
              question: "I can’t see a module or assigned task",
              description: "Your role decides what appears",
              icon: "layout",
              answer: <p>Employees can check My Tasks for assigned work. If a project, task, or module is missing, ask your manager to check your assignment or your administrator to review your role access.</p>,
            },
            {
              question: "Where do I work on a client record?",
              description: "Onboarding, billing, projects",
              icon: "folder",
              answer: <p>Use Client Onboarding for contact details, business details, and documents. Use Billing &amp; Activation for billing-related work and Projects or My Tasks for delivery assignments. Available sections depend on your role.</p>,
            },
          ]} />
        </div>
        <HelpContact supportEmail={process.env.NEXT_PUBLIC_SUPPORT_EMAIL} />
        <section className="help-public-support" aria-labelledby="customer-support-heading">
          <h2 id="customer-support-heading">Customer support</h2>
          <address>
            <a href="tel:+918929596603"><Phone size={15} aria-hidden="true" />+91 89295 96603</a>
            <a href="mailto:info@sellersbuddy.in"><Mail size={15} aria-hidden="true" />info@sellersbuddy.in</a>
            <span><MapPin size={15} aria-hidden="true" />A-81, Sector 4, Noida, Uttar Pradesh 201301</span>
          </address>
        </section>
      </section>
    </AuthShell>
  );
}
