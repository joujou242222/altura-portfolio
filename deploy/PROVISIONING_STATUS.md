# ALTURA provisioning status and publication checkpoint

Verified 11 October 2026. Public publication and one-time demo provisioning are explicitly approved. **Both projects are publicly deployed and connected to the private repository.**

## Ready

- GitHub CLI authenticated. Reviewed source pushed to [joujou242222/altura-portfolio](https://github.com/joujou242222/altura-portfolio); remote visibility independently verified **PRIVATE**. No public repository publication authorized.
- New Neon **Free** project `altura-portfolio` (`fragrant-darkness-77050078`), AWS Frankfurt, PostgreSQL 17. Dedicated database **altura_demo**, owner **altura_demo_owner**, default branch `production` (`br-little-wave-b90bmmkq`). This is a new demo environment, unrelated to an existing production application.
- Rotated credentials read only from the specifically authorized external file. Direct connection authenticated to the exact database and owner; read-only inspection found **zero public application tables**. Direct endpoint TLS handshake verified its trusted hostname certificate. Neon terminates TLS at its proxy, so upstream `pg_stat_ssl` is not used as proof of client transport encryption.
- The four specifically authorized temporary environment files were deleted and verified absent; the original credential download and parent directory were preserved. No other files were deleted.
- Authorized one-time migrations and synthetic seed completed through the direct TLS connection after a fresh empty-database check. Verified 20 products, one synthetic admin, zero orders. No development database was accessed, transferred or reset. Backend runtime retains pooled TLS with `connection_limit=2` and `pool_timeout=20`.
- Fixed the portfolio-only admin shortcut to issue a session for the fixed active synthetic ADMIN identity without depending on a seed password. Normal authentication still uses password checks; global portfolio guard rejects admin writes. Backend TypeScript/build and 39 relevant regression/security tests passed.
- Vercel team `youssef-6cb4`: **Hobby Active**, no payment methods, AI credit $0, auto-reload off, paid add-ons off. Neon Free $0/month; no paid trial, credit purchase, or upgrade selected.
- Two deployed Vercel projects connected to private GitHub main: `altura-portfolio` (Next.js, repository root) and `altura-portfolio-api` (NestJS, `backend`). Node 24, basic builds; backend Frankfurt `fra1`, Fluid Compute enabled. Project model-training data sharing disabled.
- Frontend **5** Production variables saved: four configuration entries and the secret proxy key. Backend **25** Production variables saved as Secret, including the pooled database URL and fresh JWT/proxy/cron/admin values. No Preview or Development scope receives these values. No outbound email or real payment credentials supplied.
- Live public production aliases: `https://altura-portfolio-joujou.vercel.app` and `https://altura-portfolio-api-joujou.vercel.app`. Both aliases are live; the API requires the server proxy for commerce requests.
- [Eligibility assessment](VERCEL_ELIGIBILITY.md): current rules plus closely matching Vercel Staff guidance support strictly personal, noncommercial portfolio use. This is not individual binding authorization. Optional inquiry prepared, not posted; Community Help is the appropriate Hobby non-billing channel.
- Approved local implementation and validation retained; no redesign or application feature additions during provisioning.

## Completed publication and verification

The existing Vercel GitHub App installation was verified as limited to this private repository. Both projects automatically deploy from main; no additional installation was needed. Both hosted builds succeeded after explicit inclusion of development build tools. Production storefront access needs no Vercel account, while preview protection and API proxy authentication remain enabled.

The live API suite passed 79 checks covering public pages/media, isolated customers, cookies, carts, synthetic checkout, inventory/persistence, ownership, read-only admin restrictions and simulated email. Browser checks covered checkout, order history, account restoration, tracking, dashboard views and responsive media. Authenticated daily cron execution logged 200; unauthorized requests were rejected. See [live verification](PORTFOLIO_LIVE_VERIFICATION.md).

Never rerun the one-time provisioning/seed against the populated database. No development database was accessed or reset. No Community inquiry was posted. Free quotas, idle starts and lack of an SLA remain limitations.
