# Sellers Buddy CRM · Phase 1 update

Run `npm ci` and `npm run dev`, then open http://localhost:3000. The demo opens as Admin. Use the avatar menu to switch roles.

## Screens

| URL                   | What to show                                                                        |
| --------------------- | ----------------------------------------------------------------------------------- |
| `/home`               | Workspace overview and section navigation                                           |
| `/service/onboarding` | Search and filter the shared client directory or start onboarding                                       |
| `/service/dashboard`  | Recent onboarding, service workload and overdue work                                |
| `/service/inbox`      | Client creation, reminders, mentions and service task notifications                 |
| `/service/my-tasks`   | Existing task views filtered to Service                                             |
| `/billing/clients`    | Shared client directory and the four-step Add New Client drawer                     |
| `/billing/dashboard`  | Bundle dates and Billing & Activation workload                                      |
| `/billing/inbox`      | Billing & Activation notifications                                                  |
| `/billing/my-tasks`   | Existing task views filtered to Billing & Activation                                |
| `/clients/c1`         | Example client detail with service dates, reminder, tasks and marketplace checklist |
| `/users`              | Admin user directory, presence and mock invitations                                 |

## Demo flow

1. In Billing & Activation, open Clients and choose **Add New Client**.
2. Enter the brand and primary contact, choose current and target marketplaces, configure services, and mark document readiness. Confirm the details in Review before saving.
3. Switch to Service and open Client Onboarding. The new client appears first when the directory is unfiltered.
4. Open a client to check off marketplace work and add a task through the existing TaskForm. The shared DueDate component highlights overdue work.
5. Use the sidebar's external-arrow icon, Ctrl+click or middle-click to open another workspace tab. Use arrow keys to change tabs and Delete to close the focused tab.

## Components

- Workspace navigation includes SectionRail, SectionSidebar, WorkspaceTabs, TabItem and WorkspaceLink. Zustand manages session-persisted tabs and the active page is reflected in the URL.
- Onboarding includes ClientOnboardingList, BillingClientsList, ClientDirectory, ClientFilters, AddNewClientModal, ClientForm, ClientReview, ClientDetailPage, ClientTasks and ClientWorkChecklist.
- Section dashboards and inboxes use the React Query workspace adapter. Client creation, checklist changes and task assignments use `src/lib/api.ts`.
- Users includes name and email search, role, account status, demo presence, last activity and an invite dialog.

Use `npm run lint`, `npm run type-check` and `npm run build` to verify the project. See [assumptions](ASSUMPTIONS.md) for the demo's behavior.
