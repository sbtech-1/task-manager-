# Sellers Buddy CRM · Phase 1 update

Run `npm ci` and `npm run dev`, then open http://localhost:3000. The demo opens as Admin. Use the avatar menu to switch roles.

## Screens

| URL                   | What to show                                                                        |
| --------------------- | ----------------------------------------------------------------------------------- |
| `/home`               | Role-aware Today view with attention, upcoming work and team workload                |
| `/login`              | Branded demo sign-in for Admin, Manager or User                                       |
| `/forgot-password`    | Simulated password-reset request                                                     |
| `/service/onboarding` | Search and filter the shared client directory or start onboarding                                       |
| `/service/onboarding/new` | Full onboarding and Quick add in a separate browser tab |
| `/service/dashboard`  | Recent onboarding, service workload and overdue work                                |
| `/service/inbox`      | Client creation, reminders, mentions and service task notifications                 |
| `/service/my-tasks`   | Existing task views filtered to Service                                             |
| `/billing/clients`    | Shared client directory and the four-step Add New Client drawer                     |
| `/billing/dashboard`  | Bundle dates, workload, and mock payments and renewals                              |
| `/billing/inbox`      | Billing & Activation notifications                                                  |
| `/billing/my-tasks`   | Existing task views filtered to Billing & Activation                                |
| `/clients/c1`         | Example client detail with service dates, reminder, tasks and marketplace checklist |
| `/clients/c1/client-view` | Read-only client preview and print summary |
| `/users`              | Admin user directory, presence and mock invitations                                 |

## Demo flow

1. In Billing & Activation, open Clients and choose **Add New Client**.
2. Enter the brand and primary contact, choose current and target marketplaces, configure services, and mark document readiness. Confirm the details in Review before saving.
3. Switch to Service and open Client Onboarding. The new client appears first when the directory is unfiltered.
4. Open a client and update a marketplace status. The header and both directories show the same onboarding progress. In **Work to do**, complete a prerequisite to unlock its dependent steps. The steps also appear under Tasks and in Service My Tasks. The shared DueDate component highlights overdue work.
5. Open the client's **Activity** tab to see creation, status changes, task and step events, reminders and notes. Add a note with an @mention to generate a local Service Inbox notification.
6. Use the sidebar's external-arrow icon, Ctrl+click or middle-click to open another workspace tab. Use arrow keys to change tabs and Delete to close the focused tab.

## Components

- Workspace navigation includes SectionRail, SectionSidebar, WorkspaceTabs, TabItem and WorkspaceLink. Zustand manages session-persisted tabs and the active page is reflected in the URL.
- Onboarding includes the shared directories and form, MarketplaceJourney, OnboardingProgress, OnboardingChecklist, ActivityTimeline and NoteComposer.
- Marketplace templates live in `src/lib/onboardingTemplates.ts`. Tasks hold the step completion state. Client activity entries are written through `src/lib/activity.ts` and the mock API.
- Section dashboards and inboxes use the React Query workspace adapter. Client creation, checklist changes and task assignments use `src/lib/api.ts`.
- Users includes name and email search, role, account status, demo presence, last activity and an invite dialog.

Use `npm run lint`, `npm run type-check` and `npm run build` to verify the project. See [assumptions](ASSUMPTIONS.md) for the demo's behavior.

## Part B demo

1. Open Billing Dashboard, choose a payment bucket and group or filter by company, brand or marketplace.
2. In either directory, filter by **Needs attention** and export the filtered rows with **Export CSV**.
3. Open a client to update document status or attach a Drive URL. Use **Copy reminder message** for pending documents.
4. Choose **Preview client view** to see the client-facing progress and outstanding documents. Use **Print summary** for paper or PDF.
5. In either onboarding drawer, use **Save as draft** to resume later or **Quick add** to create a minimal client record. Press Ctrl+K to jump to a client, task or workspace page.

## Design polish

The navigation, dashboards, client directory and detail, forms, list screens, client preview and command palette use the updated cool-neutral palette and compact Inter typography. Client detail groups the existing workflow into Overview, Work to do, Activity and Documents.

See the [design audit](design/AUDIT.md), [plan](design/PLAN.md), [critique](design/CRITIQUE.md) and matching screenshots in [before](design/before/) and [after](design/after/).

## Client Overview journey

Open `/clients/c1` to see each target marketplace's ordered tasks, due dates, owners and blockers. Each step opens the existing task detail. The estimated time to live uses the latest due date among unfinished onboarding tasks.

## Today

Open `/home` and switch demo roles to compare the workspace, team and personal views. The attention list surfaces due reminders, overdue tasks, pending documents and inactive clients. Upcoming work uses a seven-day horizon. Admin and Manager have a workload table.

## Demo sign-in

Choose an account on `/login` and use **Sign in** to open Today as that role. **Sign out** in the avatar menu returns to sign-in. The app has branded icons, route-specific titles, a custom 404 and a retry screen.
