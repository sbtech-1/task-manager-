# Cloudflare demo deployment

Connect the Cloudflare Worker `sellers-buddy-crm` to the GitHub repository `sbtech-1/task-manager-`. Select `main` as the production branch and leave the root directory at the repository root.

- Build command `npm run cf:build`
- Deploy command `npx wrangler deploy`

Use the Worker’s HTTPS URL shown in Cloudflare after deployment. Cloudflare deploys subsequent pushes to `main` to that same URL after a successful build. The Next.js adapter supports the app’s dynamic routes. The demo uses browser-session mock data, so client records entered in one browser session do not appear in another.
