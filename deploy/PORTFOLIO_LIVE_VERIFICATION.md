# ALTURA live verification — 11 October 2026

Public frontend: https://altura-portfolio-joujou.vercel.app/

Private source: https://github.com/joujou242222/altura-portfolio

## Verified outcomes

The live API integration suite passed **79 checks** against the public HTTPS aliases. Local evidence is in ignored `test-results/deployment/live-api-results.json`; no credentials or tokens are recorded. The browser initially visited an unauthenticated storefront. Independent unauthenticated HTTP checks confirmed public access without Vercel login.

| Area | Result |
| --- | --- |
| Browsing | Homepage, collections, two product pages, search, sitemap and robots returned 200; rendering remains backend-independent |
| Media | Hero autoplay on desktop/mobile, loaded fonts, product imagery and MP4 range responses returning 206 |
| Authentication | Isolated customer identities, secure HttpOnly SameSite=Lax cookie, refresh and page-reload restoration |
| Cart | Guest add/update/remove, customer merge, isolated second cart; quantity above three rejected |
| Checkout | Real quote/order API and mock completion; PAID persisted and inventory decreased correctly |
| Customer UI | Browser checkout confirmation, order history after reload, tracking and synthetic address saved |
| Ownership | Another visitor received 404 for the order; guest order enumeration rejected with 403 |
| Admin | Read-only disclosure; dashboard, catalog, inventory, orders, customers, payments, returns, categories, collections, discounts, support, newsletter, shipping and audit loaded |
| Server restrictions | Admin POST/PATCH/DELETE, mixed-case route and admin customer-profile mutation returned 403 |
| Security | Direct/forged-proxy API and unauthorized cron returned 401; foreign-origin write, registration and real payment webhook rejected |
| Email | Recovery/newsletter simulated without reset links; no newsletter rows or outbound email deliveries created |
| Responsive UI | 390px homepage/menu/collection/product, 768px product, 1440px homepage; no horizontal overflow |
| Maintenance | Daily cron 03:00 UTC; authenticated manual execution logged 200, unauthorized tests 401 |
| Deployment | Both projects build automatically from private GitHub main |

Individual Egypt-based session samples: homepage about 760ms, collection 241ms, product pages 208–458ms; warm API interactions generally 140–810ms. These are observations, not a controlled Lighthouse benchmark or an SLA.

After over five minutes without demo traffic and a fresh automatic backend deployment, homepage was 593ms and first catalog API call 1,600ms. Neon still reported ACTIVE, so a fully suspended-database cold start was **not conclusively reproduced**. Read-only checks confirmed both an earlier order and the latest test order survived redeployment, with inventory unchanged and no outbound email rows. Final documentation deployment at commit `6c59add` succeeded for both projects.

Additional public information pages (about/contact/lookbook/press/FAQs/shipping/terms/journal), return entry and login returned 200; an unknown route returned 404. Settled mobile catalog and product images loaded successfully. Lazy editorial video reached readyState 4 with advancing playback; the final public browser tab had zero captured console errors.

## Resolved issues

Initial hosted backend build exited 127 because production installation omitted build tools. Explicit `npm ci --include=dev` corrected both configurations; subsequent builds succeeded. Portfolio admin shortcut was corrected to validate the fixed active synthetic ADMIN identity without dependence on a seed password. Normal password authentication remains unchanged; backend TypeScript/build and 39 targeted regression/security tests passed. Metadata title encoding was corrected without design changes.

An early test requested a nonexistent DELETE route and received 404. The corrected test uses the actual image-delete endpoint and confirms server-side 403; all 79 corrected checks passed.

## Real and simulated behavior

Sessions, carts, quotes, orders, inventory, addresses, support conversations and admin data views use real NestJS/Prisma/PostgreSQL persistence. Payments and email are explicitly simulated; no money is collected or email sent. Delivery/fulfillment is not performed. Catalog rendering uses the build-backed synthetic catalog; changes require rebuilding.

Admin is server-enforced read-only. New orders cannot advance to delivered, so the existing delivered-order return workflow cannot be completed for a newly placed demo order. Editable dashboard controls may remain visible but writes are rejected.

Demo identities expire after 24 hours; daily physical cleanup can retain rows for roughly 48 hours. Live cron execution was verified; natural 24-hour expiry was not awaited. Cleanup/stock restoration was verified locally. Free services have no SLA and can pause at quota limits; idle database starts can delay interactions. No artificial keep-alive traffic is configured.

Every business workflow, device and sustained-load scenario was not exhaustively tested. Scanners reduce secret risk but cannot prove absence of every sensitive string.

## Updates and free operation

Run relevant local checks and `npm run qa:source`, review the diff and push main to the private repository. Check both automatic Vercel builds. Ordinary deployments retain Neon rows until expiry; never reset/reseed the populated database during builds. Reviewed schema migrations use the direct connection to this dedicated demo database only.

Watch shared Vercel usage/bandwidth/images/functions, Neon storage/compute/transfer and cron logs. Keep Hobby/Free with no paid trial, upgrade, credits or recharge. Preserve noncommercial scope and reassess eligibility if it becomes operational commerce. See the [deployment runbook](PORTFOLIO_DEPLOYMENT.md) and [eligibility assessment](VERCEL_ELIGIBILITY.md).
