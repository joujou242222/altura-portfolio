# ALTURA recruiter demo deployment

Publication was explicitly approved and completed on 11 October 2026. Both Vercel Hobby projects deploy automatically from the private GitHub repository; the dedicated Neon Free database contains synthetic demo data. See [current deployment status](PROVISIONING_STATUS.md) and [live verification](PORTFOLIO_LIVE_VERIFICATION.md). Never upgrade plans, buy credits, or attach paid add-ons.

## Architecture and behavior

| Component | Deployment |
| --- | --- |
| Storefront | Next.js, Vercel Hobby, repository root, Node 24 |
| Commerce API | NestJS, separate Vercel Hobby project, root `backend`, Node 24, Frankfurt `fra1` |
| Persistence | New Neon Free project, Frankfurt where available, dedicated `altura_demo` database |
| Media | Existing images, videos, and fonts in `public`, served through the frontend CDN |
| Git | Personal-account **private** GitHub repository, `main` production branch, connected to both projects |
| Public address | Provider-assigned HTTPS `*.vercel.app`; live frontend `https://altura-portfolio-joujou.vercel.app/` |

The homepage is prerendered. Product, collection, search, and sitemap rendering uses the checked-in synthetic catalog, synchronized from the backend catalog during `prebuild`. It does not wait for the API or database. Live variant availability, carts, authentication, checkout, orders, inventory transitions, customer profiles, support conversations, returns, and admin views use the real NestJS/Prisma/PostgreSQL implementation. Catalog changes require a Git commit and frontend rebuild; read-only demo admin cannot alter the catalog.

Each browser receives a signed, HttpOnly visitor cookie and its own synthetic customer identity, with a 24-hour lifetime. Visitor/customer quotas and rate limits are stored atomically in PostgreSQL, shared across function instances. Demo login creates at most 500 retained customer identities. Global limits include 20,000 API requests and 1,500 writes per day; visitors have 1,200 requests, 120 writes, and five placed orders per day. Additional per-client and endpoint limits apply, including five login attempts per five minutes. Cart lines are limited to three units. Retained carts, orders, support tickets, addresses, and refresh sessions have capacity ceilings. These controls limit database writes, **not all infrastructure consumption**: rejected requests still invoke functions and cold starts can still connect to Neon. Use the provider's included firewall for volumetric abuse.

Admin demo tokens retain the existing ADMIN identity for compatibility with data views. A global server guard rejects every administrative write and rejects other non-authentication writes made using an admin token. The dashboard labels this restriction; editable controls may show a server rejection. Do not publish a separate admin password. Customer identity/password changes and conventional registration/login are disabled in this profile; customer profile/address inputs are replaced with synthetic values before storage.

Card payments use the existing mock provider, with a fixed read-only test card and a button labeled **Simulate payment**. They create real demo orders and update real inventory without charging anything. Cash-on-delivery, if selected, creates a demonstration order without a delivery. No SMTP, Resend, Stripe, or Paymob credentials are allowed. Newsletter subscription and password/support email recovery explicitly return simulated outcomes without email, private links, or reset tokens. Support replies are real database conversations, with synthetic text; no email delivery jobs are queued. No persistent worker or local writable state is required for this profile.

Ordinary production retains its payment and email safeguards. The portfolio exception requires `PORTFOLIO_DEMO_ENABLED=true`, hosted demo login, mock payments, and the exact database name `altura_demo`; invalid combinations fail startup.

Guest order/return lookup is disabled in portfolio mode; authenticated order confirmation and tracking preserve owner isolation. Returns still require a delivered order. Newly placed demo orders remain unfulfilled because read-only admin cannot advance shipping/delivery, so the normal return eligibility workflow is present but cannot be completed for a fresh demo order. No fulfillment or refund is represented as real.

## Hosting eligibility and free limits — checked 11 October 2026

[Vercel Hobby](https://vercel.com/docs/plans/hobby) is for personal, non-commercial use. The [eligibility assessment](VERCEL_ELIGIBILITY.md) now considers both the September 2026 rules and Amy Egan's closely matching Vercel Staff response about fictional portfolio storefronts. Hobby is supported for ALTURA's disclosed noncommercial demo scope. This is an evidence-based assessment, not individual binding provider authorization. Keep real payment, sales, advertising, and paid-client use disabled; reassess any scope change. Optional clarification belongs in Community Help and must not be publicly submitted without separate permission.

The compliant zero-cost fallback is **Netlify Free + Neon Free**. Netlify's [official Free-plan announcement](https://www.netlify.com/blog/introducing-netlify-free-plan/) expressly permits commercial projects. Current [credit-based Free terms](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) provide 300 credits/month with a hard limit and no automatic recharge. Use a personal-account private repository with one owner; organization/private collaboration needs a separate eligibility check. Next.js uses Netlify's supported runtime, and NestJS needs an Express/serverless handler and scheduled-function adapter. This fallback is identified, **not implemented or verified**; changing providers needs authorization and another build/runtime test. The smaller combined compute, bandwidth, and deploy credit budget can pause the site. New public Free projects also show a [Netlify badge](https://docs.netlify.com/manage/projects/powered-by-netlify-badge/).

Vercel's current Hobby guideline includes 100 GB CDN transfer, 10 GB origin transfer, 1 million function invocations, four active CPU hours, 360 GB-hours provisioned memory, and 5,000 image transformations/month. Treat allowances as account/team limits rather than multiplying them by two projects. Backend [NestJS support](https://vercel.com/docs/frameworks/backend/nestjs) detects `src/main.ts` and packages the app as one function, normally limited to 250 MB. Hosted function packaging and runtime were verified through successful builds and the live integration suite.

Neon's [official Free quota document](https://github.com/neondatabase/website/blob/main/content/faqs/free-plan-limits-and-quotas.md) currently lists 1 GB storage, 100 CU-hours, 5 GB public transfer per project, scale-to-zero after five minutes, and six-hour restore history. Quota exhaustion suspends compute or blocks storage growth, without automatic overage billing. Confirm the actual account dashboard before provisioning; limits may change. Idle database/function starts can delay the first interactive operation. Do not use keep-alive pings to evade sleep or exhaust the free quota. Passive health polling is disabled in portfolio mode; `/api/health` reports storefront liveness, **not database readiness**.

No free tier promises permanent availability or a production SLA. Preserve the repository and synthetic seed so quota suspension or loss of a project is recoverable. Media remains in Git/CDN, not Neon; no object-storage account is needed. Source intended for Git is approximately 88 MiB after excluding large source artwork and local tools.

## Preflight and one-time database provisioning

1. Review the implementation and run `npm run qa:source` before any push. The private remote is already connected; keep it private. All `.env` variants except examples, credentials documents, local PostgreSQL data, backups, runtime secrets, tools, source artwork, and build/test outputs are excluded. The scanner checks known local secret values and common credential signatures; it is not a guarantee against every newly introduced secret.
2. Authenticate GitHub, Vercel, and Neon interactively as the owner. GitHub CLI is authenticated and reviewed source is pushed to the private repository; no authenticated Vercel/Neon connector was found. Do not paste secrets into chat. Use provider dashboards or private, ignored local env files. Use personal Free/Hobby accounts without payment upgrades.
3. Create a **new** Neon Free project and an empty `altura_demo` database. Do not import development data, credentials, backups, or existing customer records. Do not select an existing remote database. Record its host/region privately. Generate independent random secrets (at least 32 bytes) for JWT access, JWT refresh, the shared commerce proxy, cron, and the seed admin password.
4. Use `deploy/portfolio.backend.env.example` as a **private** configuration template. Provide the direct Neon TLS connection string as `DATABASE_URL` **only for provisioning/migration**. Empty forbidden credential fields prevent Prisma from implicitly falling back to local development env values during local checks. Never use development `.env` as a deployment template.
5. In `backend`, run `npm ci --include=dev`, `npm run prisma:generate`, and `npm run build`. With private env loaded, set `DEMO_PROVISION_EMPTY=true` and execute `npm run demo:provision`. The wrapper checks the profile and requires zero application tables **before migrations**; it refuses populated databases. It applies all migrations and seeds only synthetic catalog/shipping data and the fixed demo admin identity. Do not force/reset a failed or partial provisioning run; inspect privately and use another explicitly authorized new empty database if necessary.
6. Remove the provisioning-only flag afterward. Use Neon's **pooled** TLS connection string for backend runtime, preferably with `connection_limit=2&pool_timeout=20` appended to the existing query string. Keep secrets out of logs and source. The database URL must retain `/altura_demo`. Prisma generation occurs in the Vercel install command; migration and seeding **never** run in ordinary Vercel builds, previews, or redeployments.

## GitHub and Vercel checkpoint

Private repository creation and the reviewed source push are authorized. Public publication remains a separate checkpoint. Configuring unlinked empty projects is safe preparation; connecting GitHub or deploying source must wait if it would make the application public. No domain purchase or billable provisioning is authorized.

1. Create the private repository under the owner's personal account, commit reviewed source under their configured Git identity, and push `main`. Verify repository visibility through GitHub. Install/authorize the Vercel GitHub app for that repository only.
2. Create two Hobby projects connected to this repository: backend root `backend`, framework NestJS; frontend root `.`, framework Next.js. Allow the backend project to include files outside its root only if the provider build requires that option. Choose Node 24 and verify Fluid Compute is enabled. Use each root's `vercel.json`; backend install generates Prisma and the build compiles Nest. Select Frankfurt where supported and locate Neon in the same region.
3. Configure backend secrets and non-secret variables from its example. Configure frontend from `portfolio.frontend.env.example`, including `NEXT_PUBLIC_PORTFOLIO_DEMO=true` **at build time**, `/api/v1`, the eventual HTTPS site origin, and `COMMERCE_INTERNAL_API_URL=https://<api-project>.vercel.app/api/v1`. Share only `COMMERCE_PROXY_SECRET` between projects. Never put that secret or database/JWT/admin/cron credentials in a `NEXT_PUBLIC_*` variable.
4. Configure **production scope** deliberately. Do not give preview branches access to the deployed demo database or production secrets; use separately authorized isolated demo branches if full preview integration is needed. Prevent fork/untrusted branch access. Verify the exact URLs before updating origins and building the frontend.
5. Disable visitor-facing Vercel Authentication on the **frontend production domain** so recruiters can browse without a Vercel account. Keep preview protection. The backend is network-accessible for proxy and Vercel cron delivery but rejects requests lacking its server-only proxy secret; exempt cron from any provider protection only as required, keeping its `CRON_SECRET` authentication. Do not expose a provider bypass token to the client.
6. Deploy only after explicit approval. The daily Hobby-compatible cron calls `/api/v1/portfolio/maintenance` with Vercel's `CRON_SECRET` bearer header. It releases expired reservations, removes expired demo data, reverses demo inventory movements, and clears old quota rows. Accounts stop authenticating after 24 hours; physical cleanup may occur at the following daily run (up to roughly 48 hours retention). Monitor cron success. Do not configure a minute-level Hobby cron.

## Local validation

Both production builds, both TypeScript checks, and all 310 backend tests have passed during implementation. `npm run qa:portfolio` uses an isolated temporary PostgreSQL cluster and random synthetic credentials, runs fresh migrations/seed, and starts both apps with `NODE_ENV=production`. It never reads or changes the development database. On a new checkout supply installed PostgreSQL binaries via `ALTURA_QA_PG_BIN`; install Playwright Chromium separately (`npx playwright install chromium`) if absent. Test ports 5447/4507/3307 must be free.

The integration check covers proxy/direct-backend authentication, secure HttpOnly refresh cookies, separate visitors, guest cart merge, cart data, quote/place order, mock completion, inventory, persistence after API restart, owner isolation, admin-write rejection, simulated email/no delivery rows, and cleanup/stock restoration. Fresh Playwright browser contexts exercise search, customer login, cart, card checkout, order history, admin views, media, JavaScript errors, and layouts at 390/768/1440 pixels. It verifies storefront pages and video range responses with the API stopped. Screenshots go to ignored `test-results/portfolio-demo`.

Typical commands, run from the indicated root:

```powershell
# Frontend root; these variables are public build settings, not secrets.
$env:NEXT_PUBLIC_PORTFOLIO_DEMO='true'
$env:NEXT_PUBLIC_API_URL='/api/v1'
$env:NEXT_PUBLIC_SITE_URL='https://<chosen-project>.vercel.app'
npm run build
npm run lint
npm run qa:source
npm run qa:portfolio

# backend directory
npm run prisma:generate
npm run build
npm run typecheck
npm test -- --runInBand
```

## Live verification — completed; repeat after relevant changes

From a fresh unauthenticated browser, verify HTTPS and absence of a provider login screen, homepage, search, collection/product pages, images/fonts/video playback, and mobile navigation/layout. Create an isolated customer demo, add/update/remove cart items, complete a simulated card checkout, inspect orders and account details, reload to test refresh-cookie restoration, and verify another session cannot read that order. Log in as admin and inspect dashboard, catalog, inventory, orders, customers, support, and returns. Confirm a representative admin POST/PATCH/DELETE returns **403 from the API**. Confirm browser-supplied forwarding/proxy headers do not bypass trust.

After genuine idle time, record first-page and first-interaction latency without synthetic load tests. Redeploy unchanged source and confirm a demo order survives (before its expiry); then verify the daily cron works and inventory is restored. Confirm forbidden real-payment/webhook routes and email credentials are absent, email workflows are labeled simulated, and no raw reset/refresh token reaches page JavaScript or logs. Actual URLs and results are recorded in PORTFOLIO_LIVE_VERIFICATION.md; **local checks are not live verification**.

## Updating and staying free

Commit changes and push `main`; the GitHub integration triggers both relevant Vercel projects. Lockfiles and Node major are pinned. Run local checks before pushes, and avoid repeated deploys solely to test previews. For schema changes, review migrations and authorize the remote operation separately; use the direct demo connection for `prisma migrate deploy`, then redeploy the backend. Never rerun the one-time synthetic seed against a populated database. Ordinary deploys retain database rows until their demo expiry/cleanup.

Watch Vercel usage (both projects), image transformations and bandwidth, Neon compute/storage/transfer, and cron logs. Vercel/Neon limits can pause interactive features; the build-backed storefront continues rendering if only Neon is unavailable. Reject upgrades, paid trials, credit purchases, or automatic recharge. If quotas are threatened, tighten abuse controls, reduce deployment frequency, or temporarily pause interactive actions; do not migrate to a billable service without permission. Catalog prices, orders, payments, delivery promises, and account records are demonstration data only.
