# Sellers Buddy production security and recovery

## Current status

The review Worker uses Cloudflare D1 with server-side employee sessions and permission checks. It contains review accounts and sample records. Keep it separate from production. The repository's default Worker configuration is not a production D1 configuration. Confirm the client's Workers subscription, intended production Worker, D1 binding and file storage with the account owner before deployment.

Production account approval, privileged-account MFA, combined roles, Service-team scoping, manager task review, private file migration and the recovery drill remain release gates.

## Ownership and zero-cost controls

- The client owns the GitHub repository, Cloudflare account, production database, private file storage and backup encryption keys. Assign a named backup operator and a second authorized recovery contact. Use individual administrator accounts with MFA for GitHub and Cloudflare.
- Keep Workers and D1 on Free. Review Workers request and CPU metrics plus D1 row reads, row writes and storage. Free quotas are shared where specified by Cloudflare. Start reviewing usage at 60% of the applicable limit and investigate before it reaches 80%. Treat these as operational thresholds, since analytics can lag.
- Use the client's existing restricted Drive storage if its quota and access model are suitable. Any new subscription, metered storage or paid upgrade requires client approval. Reaching a free quota can interrupt the CRM.

## Account and record access

- Create a separate production administrator through the client-controlled setup. Give each user an individual Employee ID. Keep the existing production identity and password hash when editing profiles or deploying updates.
- Implement Manager-created accounts in a pending state. Only the approved Admin can activate them. Add privileged-account MFA and a documented MFA recovery process before granting real Admin or Manager access.
- Test Akhilesh's combined Admin and Sales Manager access, Shivam's Service-only Manager access, and the Employee's own-task scope. Test direct URL and API access, assignment, approval, password reset, role changes, and revocation after a staff member leaves.
- Audit approval, role changes, credential resets and sensitive exports. Record who acted, which record was affected, when it happened and the result. Keep passwords, session tokens and sensitive payloads out of logs.

## Database and files

- Keep structured CRM data in D1. Store new file contents separately under restricted sharing. Validate what can be uploaded and check access before serving or linking to a file.
- Preserve existing receipt images until a copy is uploaded, verified and linked. Keep support for old receipt records through the transition. Compare the original and new file contents, and reconcile any missing or inaccessible file before considering removal of an old copy.
- The workspace refreshes every two minutes while visible and rechecks stale data when the user returns. Save operations refresh the relevant workspace. Keep access enforcement on the server regardless of browser refresh timing. Measure the largest list screens and add pagination or indexes where the measurements show excessive reads.

## Backup and recovery

1. Verify the D1 Time Travel window for production. Workers Free includes seven days on supported D1 databases. Review the latest recovery bookmark before a schema release.
2. Use Wrangler's D1 export command against the explicitly verified production database to create a SQL export. Encrypt it with a client-approved tool before uploading it to separately controlled storage. Store encryption keys separately from backups. SQL exports can contain personal information and password hashes. Keep exports out of Git and restricted to the recovery operators.
3. Agree on retention and destination capacity with the owner. Start with daily exports and an additional pre-release export. Keep attachment backups separately, with a list of the file references they cover. Verify that backups are recent and readable.
4. Exercise recovery in an isolated environment. Restore a sample export into a separate database, verify counts and linked records, and test that attachments are readable by authorized users. Test account access with synthetic credentials. Record the date, operator, time taken and the data that could be recovered.
5. In an incident, stop writes where practical and preserve the latest available data before recovery. Compare the recovery point with later valid transactions and reconcile them. Authorize any destructive live restore explicitly. Invalidate restored sessions and review role changes and offboarded users before reopening access.

## Release and handover

1. Verify the production Worker and D1 target before any writes. Record the Git commit, Worker version and database migration list.
2. Use a copy of representative test data and apply all pending migrations. Prefer additive migrations that support the previous app version. Verify the new and previous builds against the updated schema before a production rollout.
3. Run type-check, lint and a Cloudflare build. On staging, use Admin, Manager and Employee accounts for a complete customer and task flow, including denied-request checks. Check backups, ownership and free-plan request, CPU and database usage.
4. Obtain client sign-off before production. Back up the database, apply reviewed migrations, and deploy the approved build against the same production binding. Verify login, permissions and key records after release. If the app is faulty, prefer reverting to a compatible Worker version. A database rewind can undo valid writes.

Official references: [D1 Wrangler commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/), [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/), [D1 usage](https://developers.cloudflare.com/d1/platform/pricing/) and [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).
