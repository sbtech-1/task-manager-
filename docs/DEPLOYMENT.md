# Cloudflare demo deployment

Connect the Cloudflare Worker `sellers-buddy-crm` to the GitHub repository `sbtech-1/task-manager-`. Select `main` as the production branch and leave the root directory at the repository root.

- Build command `npm run cf:build`
- Deploy command `npx wrangler deploy`

Use the Worker’s HTTPS URL shown in Cloudflare after deployment. Cloudflare deploys subsequent pushes to `main` to that same URL after a successful build. The Next.js adapter supports the app’s dynamic routes. The demo uses browser-session mock data, so client records entered in one browser session do not appear in another.

## Employee access database

For the production release gates and backup and recovery procedure, see [Production security and recovery](PRODUCTION-SECURITY.md).

For a real employee workspace, create a Cloudflare D1 database and add it to the Worker's Wrangler configuration as the `CRM_DB` binding. Apply both SQL migrations from the `migrations` folder before deploying. Initialize the first administrator using `scripts/bootstrap-access.mjs`. Set the process-only `SB_BOOTSTRAP_PASSWORD` to a unique password of at least 12 characters, run the script, and apply its SQL using Wrangler. Keep the generated SQL out of version control and clear the environment variable afterward. The initial employee ID is `EMP001`. Running the bootstrap again preserves existing credentials and role settings.

Set `NEXT_PUBLIC_CRM_SERVER_ACCESS=true` in the Next.js build environment and rebuild. Keep demo credentials disabled for this deployment. The server limits sign-in attempts per employee ID and Cloudflare client address. Verify administrator and restricted employee access against the database before sharing the link. Employee accounts and roles are database-backed in this mode. Business records such as tasks, clients, and billing data require their own protected endpoints before they can appear in the server-backed workspace.

## Billing and task migration rehearsal

Migration 0012 copies existing activations, projects and tasks with their IDs intact into tables that support invoice-independent activation. The old tables remain in place. Before applying it to a shared environment, pause writes to the old workflow, back up the database, compare both sets of row counts and foreign keys, then switch the Worker to the new tables. Avoid rolling back to the old write paths after accepting new records without reconciling both sets of tables.

On staging, verify paid, partially paid, and unpaid services. Activate an unpaid service with recorded approval, create its project, and record payment after activation. Verify a pending service without approval cannot activate once payment terms are set. Use synthetic employees to verify assignment in both directions and direct API denial on a project outside the actor's scope.

The Employee staging Worker uses `scripts/employee-staging-worker.mjs` as its entry point and a `*/30 * * * *` Cron Trigger. Keep the existing staging-only D1 binding. The wrapper delegates web requests to OpenNext and inserts same-day and overdue reminders for active Employees. The database's unique reminder index prevents duplicates between the scheduler and Inbox requests.
