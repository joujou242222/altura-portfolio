# ALTURA portfolio implementation validation

Validated locally on 11 October 2026, Windows, Node 24.14.0, using the production portfolio profile.

| Check | Result |
| --- | --- |
| Next.js production build, including type validation | PASS; homepage prerendered, 63 static routes generated |
| Frontend `npm run lint` (TypeScript) | PASS |
| NestJS production build | PASS |
| Backend TypeScript | PASS |
| Backend Jest | PASS; 39 suites, 310 tests |
| Production integration, disposable PostgreSQL | PASS |
| Source/private-file check | PASS; 793 candidate files, 88.4 MiB at time of scan |
| Fresh-browser desktop/mobile checks | PASS; 390, 768, 1440 px; screenshots inspected |
| Remote Vercel packaging, HTTPS, cold starts, redeploy | NOT RUN; publication checkpoint pending |

The integration test ran fresh migrations and synthetic seeding in a temporary `altura_demo` database. A second provision attempt was refused. Concurrent quota requests accepted exactly five operations under a five-operation allowance; a new limiter instance still rejected another request. Tests verified secure HttpOnly refresh cookies, same-origin proxying, rejection of direct backend requests, separate visitor identities, guest-cart merge, account ownership, real quote/order/payment/inventory persistence, mock payment completion, admin reads and rejected mutations, simulated newsletter/password recovery, absence of support email delivery records, and expiration cleanup with restored stock.

Playwright used fresh customer and admin browser contexts. It exercised search, customer demo login, add-to-cart, checkout with the fixed test card, successful order confirmation, order history/tracking, and admin catalog/inventory/order/customer navigation. It checked visible images and horizontal overflow at three viewport sizes, and collected no page JavaScript exceptions. Lazy images were explicitly loaded for media checks. Production pages and video byte-range requests also passed with the API stopped. These are localhost results, not claims about public hosting latency or Vercel's runtime.

Real features: authentication/session rotation, carts, orders, PostgreSQL persistence, inventory transitions, account data, and admin data queries. Simulated/restricted features: card payment outcome, email-dependent workflows, physical delivery, synthetic personal inputs, 24-hour customer sessions, read-only admin, and disabled guest order/return lookup. Returns retain ordinary commerce eligibility rules; a newly paid demo order cannot be returned until delivered, and demo admin cannot advance fulfillment. There are no real deliveries or refunds. Customer-facing catalog rendering uses the build-time synthetic fixture; live inventory is loaded for interactive actions.

Public URL: **not created**. Private GitHub remote: **not created**. Local Git initialized; no commit/push. No remote database, external account, paid service, domain, or deployment was provisioned. Existing development data was not migrated or overwritten.

One temporary folder from the interrupted Windows harness launch remains outside the project (`altura-portfolio-qa-5PEoqQ` under the user's temporary directory). Its PostgreSQL server was stopped. Automatic approval review rejected the subsequent removal command with “blocked by policy.” Successful later test runs removed their own disposable clusters. This folder is not in Git or deployment source.

See [deployment instructions](PORTFOLIO_DEPLOYMENT.md) for provider eligibility, current free limits, environment configuration, owner authorization, live acceptance checks, and GitHub update procedures. The source check is heuristic and must be repeated after newly adding secrets or configuration.
