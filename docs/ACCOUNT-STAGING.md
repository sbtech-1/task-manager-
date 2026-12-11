# Account staging

Use an isolated Worker and D1 database with synthetic accounts. Apply the repository migrations to that database and build with `NEXT_PUBLIC_CRM_SERVER_ACCESS=true`.

## Manual account setup

Leave `ACCOUNT_EMAIL_ENABLED` and `NEXT_PUBLIC_ACCOUNT_EMAIL_ENABLED` unset. In Employees, an Admin can generate a temporary password for a new account, an account awaiting approval, or an existing account that needs recovery. Copy it before saving and share it privately with the intended person. The temporary password expires after 24 hours. The first successful sign-in with it requires a different personal password before issuing a workspace session. Issuing a replacement password revokes existing sessions.

For staging, configure the Worker secret `ACCOUNT_AUTHENTICATOR_SECRETS` as a JSON map from synthetic Employee IDs to unique, 32-character uppercase Base32 TOTP secrets. The client-authorized operator generates each seed using a secure local secret workflow and transfers it privately to the account owner. Enter it in a standard authenticator app using six digits and a 30-second period, then verify sign-in and test that reusing the same code is rejected. Privileged accounts without an entry cannot sign in when this Worker secret is present.

For recovery, independently verify the employee's identity using the client's approved process. Rotate only their seed in the staging Worker secret. This invalidates prior authenticator codes and sessions tied to the old seed. If compromise is suspected, also issue a new temporary password. Share the new seed privately, verify sign-in from the new device, and record who approved recovery without recording the seed. The operator keeps the current map in the client's secret manager. Do not paste seeds into chat, Git, or shell logs. Keep the Worker secret present throughout recovery so privileged sign-in stays enforced.

Manual Drive attachments use pasted HTTPS links. The CRM does not fetch their contents or grant Drive sharing permissions. Keep the source file restricted to its intended viewers. Direct binary uploads require a separately approved private storage destination and are disabled for now.

## Future password recovery email

Use a Cloudflare Email Service sending domain with an approved sender, and restrict the staging `ACCOUNT_MAIL` binding to the tester's verified destination address. Set `ACCOUNT_MAIL_FROM` to the approved sender and `ACCOUNT_LINK_ORIGIN` to the HTTPS origin of the staging Worker. Keep the production binding disabled until sign-off. Never add real mailbox recipients to a staging allowlist.

Cloudflare Workers Free requires verification of each destination address. For automatic delivery to new recipients while keeping Workers Free, use a client-owned Resend Free account with a verified sending subdomain. Configure a sending-only API key as the Worker secret `ACCOUNT_RESEND_API_KEY`, set the same sender and link-origin variables, and omit the native `ACCOUNT_MAIL` binding on that deployment. Do not put the key in the repository. Disable click tracking for account emails. Verify delivery and free-tier limits before enabling the provider for real accounts.

Suggested sender is `no-reply@auth.sellersbuddy.in`. Add `auth.sellersbuddy.in` in Resend under Domains. Copy only the records Resend generates for that subdomain into the authoritative DNS provider. Leave the website records and the existing company mailbox MX and SPF records at `sellersbuddy.in` in place. Use send-only setup. On staging, set `ACCOUNT_MAIL_TEST_RECIPIENT` to the exact test inbox address so the application rejects mail to any other recipient.

Request a reset from Forgot password, open the link in the verified test inbox within 15 minutes, and set a new password. Verify that the old password and an already-open session stop working. Open the same link again and verify that it is rejected. Repeat with an expired link, an inactive account, and an unknown Employee ID. Verify the request screen uses the same acknowledgement for known and unknown accounts when email is configured.

## Account rollout

Keep Akhilesh Yadav on one identity with Admin and Sales Manager access. Give Shivam Katheria Service Manager access. Assign Devesh Kumar, Raj Chaudhary and Uday Verma Employee access. Reconcile named accounts by work email against existing records before reserving any new ID. Leave both shared mailboxes pending until named owners are confirmed.

Before staging handoff, verify Manager request and Admin approval, privileged MFA provisioning and recovery, and server-side team scope. Test each dashboard and direct API access using synthetic accounts. Record the staging URL and synthetic IDs after the complete manual flow passes. Keep email delivery disabled during this phase.

[Cloudflare Email Service Worker configuration](https://developers.cloudflare.com/email-service/configuration/send-bindings/)
