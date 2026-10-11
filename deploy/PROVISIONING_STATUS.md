# ALTURA provisioning status and publication checkpoint

Verified 11 October 2026. Public publication and one-time demo provisioning are explicitly approved. **No application deployment has been created yet; GitHub app authorization is pending.**

## Ready

- GitHub CLI authenticated. Reviewed source pushed to [joujou242222/altura-portfolio](https://github.com/joujou242222/altura-portfolio); remote visibility independently verified **PRIVATE**. No public repository publication authorized.
- New Neon **Free** project `altura-portfolio` (`fragrant-darkness-77050078`), AWS Frankfurt, PostgreSQL 17. Dedicated database **altura_demo**, owner **altura_demo_owner**, default branch `production` (`br-little-wave-b90bmmkq`). This is a new demo environment, unrelated to an existing production application.
- Rotated credentials read only from the specifically authorized external file. Direct connection authenticated to the exact database and owner; read-only inspection found **zero public application tables**. Direct endpoint TLS handshake verified its trusted hostname certificate. Neon terminates TLS at its proxy, so upstream `pg_stat_ssl` is not used as proof of client transport encryption.
- The four specifically authorized temporary environment files were deleted and verified absent; the original credential download and parent directory were preserved. No other files were deleted.
- Authorized one-time migrations and synthetic seed completed through the direct TLS connection after a fresh empty-database check. Verified 20 products, one synthetic admin, zero orders. No development database was accessed, transferred or reset. Backend runtime retains pooled TLS with `connection_limit=2` and `pool_timeout=20`.
- Fixed the portfolio-only admin shortcut to issue a session for the fixed active synthetic ADMIN identity without depending on a seed password. Normal authentication still uses password checks; global portfolio guard rejects admin writes. Backend TypeScript/build and 39 relevant regression/security tests passed.
- Vercel team `youssef-6cb4`: **Hobby Active**, no payment methods, AI credit $0, auto-reload off, paid add-ons off. Neon Free $0/month; no paid trial, credit purchase, or upgrade selected.
- Two empty, unlinked Vercel projects: `altura-portfolio` (Next.js, repository root) and `altura-portfolio-api` (NestJS, `backend`). Node 24, basic builds; backend Frankfurt `fra1`, Fluid Compute enabled. Project model-training data sharing disabled.
- Frontend **5** Production variables saved: four configuration entries and the secret proxy key. Backend **25** Production variables saved as Secret, including the pooled database URL and fresh JWT/proxy/cron/admin values. No Preview or Development scope receives these values. No outbound email or real payment credentials supplied.
- Reserved production aliases: `https://altura-portfolio-joujou.vercel.app` and `https://altura-portfolio-api-joujou.vercel.app`. These are **reserved addresses, not working live demos**.
- [Eligibility assessment](VERCEL_ELIGIBILITY.md): current rules plus closely matching Vercel Staff guidance support strictly personal, noncommercial portfolio use. This is not individual binding authorization. Optional inquiry prepared, not posted; Community Help is the appropriate Hobby non-billing channel.
- Approved local implementation and validation retained; no redesign or application feature additions during provisioning.

## Remaining deployment checklist — publication already approved

1. Completed: owner explicitly approved publication on the existing free plans and one-time provisioning of the verified dedicated demo database. Cleanup and provisioning have succeeded.
2. Authorize the Vercel GitHub app for **this private repository only** if its OAuth/installation screen requires interaction. Connect both projects to `main`; connection may trigger deployment and therefore waits for approval.
3. Completed: source and rotated-credential scans passed before pushes; direct target reverified; migrations and seed succeeded once. Do not rerun the one-time provisioning or seed against the now-populated database. Never run migration/seed in Vercel builds or previews.
4. Deploy backend and frontend using existing configurations and saved Production variables. Verify provider builds; resolve any hosted-only errors before calling the demo ready. Keep repository private and preview protection; allow recruiter access to the production storefront without a Vercel account. Preserve API proxy and cron authentication.
5. Verify fresh-session HTTPS, public browsing without backend warmup, product/search/media/mobile, isolated demo login, cookies, carts, simulated payment, persisted orders, ownership isolation, admin views and server-side 403 on writes. Verify cron authentication/cleanup, cold starts, database persistence through redeployment, and Git-triggered updates.
6. Report actual working URL, deployment IDs/results and limitations. Free quotas, Neon cold starts and no SLA remain; monitor limits, avoid real commerce/data, and reassess eligibility if purpose changes.

No public deployment, GitHub hosting integration, or Community post was performed during preparation. Account authorization may still require the owner; all publication and live verification steps remain pending.
