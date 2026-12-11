# Sellers Buddy final release checklist

- [x] Verify Admin and both Managers can access Billing & Activation within their existing scope, Employees are denied, all four roles can onboard, and a synthetic role change preserves identity and work records.
- [ ] Confirm the final roster and Akhilesh’s name split and access. Reconcile by work email and preserve existing permanent IDs. Keep all real accounts Invited pending explicit activation approval.
- [ ] Confirm the client-owned production Worker, D1 binding, approved host, and Free plan. Keep production separate from staging. Verify automatic email, file uploads, and external integrations are disabled.
- [ ] Verify privileged authenticator enrollment and recovery, temporary-password expiry, first-login replacement, session revocation, and Admin-only account activity on synthetic staging accounts.
- [ ] Take and restore a separate encrypted backup before production migration. Record original counts and IDs. Rehearse the migration and Worker cutover, then verify counts, relationships, and runtime health.
- [ ] Record client approval, the deployment version, and the rollback and recovery owners. Obtain explicit approval before production deployment or real account activation. Hand over credentials privately after approval.

The account activity log starts with migration 0020. Earlier account events are not backfilled.

## Staging evidence

- Staging migration 0022 and Worker 0f5dbed5-7fa0-4ec8-9ae0-40b69f0afd2f passed live Billing API scope checks, Admin Sales write and handoff, and synthetic role restoration with the same credentials.
- A staging D1 export was encrypted with Windows DPAPI and restored into isolated SQLite. Integrity and foreign-key checks passed. The restored copy contained 15 employees, 3 leads, 5 clients, 5 projects, 11 tasks, 2 payments, 2 invoices, and 5 employee access audit rows. Six staging accounts were pending. The backup is local and requires the same Windows user to decrypt. The local `output/staging-cleanup-review.csv` is a review inventory of that snapshot. Reconcile exact keys against a fresh export from the approved target before any cleanup. Keep the bootstrap administrator available until genuine Admin access is verified, retain the audit rows for review, and hold the task named `sumit` and its dependency chain until its ownership is confirmed.

## Approved release sequence

1. Review the current staging cleanup scope and request approval. Preserve the held records and audit history.
2. Review the source diff and migration files. Keep local credentials, DPAPI backups, test output, and temporary scripts out of Git. Push the reviewed release branch and record its commit SHA. Verify whether any GitHub workflow deploys automatically before pushing to a deployment branch.
3. Prepare a cleanup manifest with exact IDs and proof that each record is synthetic. Review relationships with client, lead, activation, billing, project, and task records. Preserve any mixed or ambiguous relationship. Review counts and affected IDs before requesting deletion approval.
4. Before any approved production mutation, verify the production Worker and D1 binding, take a fresh encrypted production export, restore it in isolation, and capture record IDs and counts. Record the previous Worker version and the database recovery procedure. Apply approved migrations and deploy the reviewed commit, then check health, access, and record preservation. A Worker rollback alone does not undo a database change.
5. After separate activation approval, reconcile the approved roster against production by email and permanent ID. Activate only confirmed accounts, hand over temporary credentials privately, and require password replacement on first sign-in and authenticator setup for privileged roles.
