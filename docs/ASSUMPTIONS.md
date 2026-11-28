# Phase 1 change request assumptions

- New clients can be created from **Billing & Activation → Clients** or **Service → Client Onboarding**. The same record appears immediately in **Service → Client Onboarding** and creates an Inbox notification for the selected account manager.
- The four-step form includes the reference intake fields, plus the CRM account manager, onboarding date and reminder. Document readiness records whether each document is ready to share. Existing client records can have no intake details.
- A client starts as **New**. New onboarding submissions require at least one service and a bundle start date. Reminders are optional. The end date adds the selected number of calendar months and uses the last date of the target month when needed.
- Reminder dates, notes and repeat choices are saved on the client. Deadline notifications are seeded for the demo. Recurring delivery is a future backend concern.
- Client details use the Service workspace and can be opened from either directory. Task views use the existing task component with section filters. Service shows Service tasks and onboarding work. Billing & Activation shows Billing and Activation tasks.
- Workspace tabs and mock data persist within the current browser tab's session. Duplicate tabs share the same underlying records. The demo starts as Aarav Mehta (Admin). Choosing Manager opens Ananya Rao's inbox and choosing User opens Meera Joshi's.
- Presence is simulated from seeded last activity. An active account with activity in the last 30 minutes displays **ACTIVE**. Invitations are local demo entries.
- Sales, Projects and Reports appear as rail placeholders. Create user is disabled. Existing task routes remain available.
- Overall onboarding progress is the equally weighted average of target marketplace statuses at 0%, 25%, 50%, 75% and 100%. Checklist completion and client account status are tracked separately because marketplace review can happen outside the CRM.
- Existing clients use their marketplace list when intake targets are unavailable. Saved legacy checklist ticks migrate to generated tasks where their prerequisites are satisfied. Seeded Live clients start with completed steps.
- Template due dates use calendar days from the onboarding date at 5 PM browser local time. Listing and Ads team tasks go to the first active eligible team member, with the account manager as fallback. The account manager is a collaborator on tasks assigned to another team.
- Listing and ad setup steps depend on the selected services. Dependencies on omitted optional steps are skipped. Reopen completed dependent steps before reopening a prerequisite.
- Initial activity for legacy records uses the account manager and the original creation timestamp. @mentions create local Service Inbox notifications. Client notes and activity remain in the browser session.
- Payment amounts and due dates are fictional demo fixtures. The 15-day, 30-day and current-month buckets can overlap. Overdue is separate. Renewal badges show the tightest upcoming window and use the existing bundle end date.
- Needs attention means five calendar days or more since the latest client activity. The creation date is the fallback.
- Legacy Ready entries carry forward as Ready. A document marked Ready or Requested is pending until it is Received or Verified. Drive links are stored as URLs. Copies of reminders stay on the clipboard.
- The workspace keeps one full onboarding draft per browser tab. Quick add uses today's onboarding date, has no bundle or reminder, and generates the base marketplace steps.
- The client view is a local preview and omits internal notes, internal tasks and document links. It uses the current browser session. Print summary prints this view.
