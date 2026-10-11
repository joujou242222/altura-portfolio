# ALTURA provisioning status and publication checkpoint

Verified 11 October 2026. **No application deployment has been created.**

## Ready

- GitHub CLI authenticated. Reviewed source pushed to [joujou242222/altura-portfolio](https://github.com/joujou242222/altura-portfolio); remote visibility independently verified **PRIVATE**. No public repository publication authorized.
- New Neon **Free** project `altura-portfolio` (`fragrant-darkness-77050078`), AWS Frankfurt, PostgreSQL 17. Dedicated database **altura_demo**, owner **altura_demo_owner**, default branch `production` (`br-little-wave-b90bmmkq`). This is a new demo environment, unrelated to an existing production application.
- Rotated credentials read only from the specifically authorized external file. Direct connection authenticated to the exact database and owner; read-only inspection found **zero public application tables**. Direct endpoint TLS handshake verified its trusted hostname certificate. Neon terminates TLS at its proxy, so upstream `pg_stat_ssl` is not used as proof of client transport encryption.
- No migration, seed, database transfer, reset, or application write has occurred. Direct TLS remains reserved for provisioning; backend runtime uses pooled TLS with `connection_limit=2` and `pool_timeout=20`.
- Vercel team `youssef-6cb4`: **Hobby Active**, no payment methods, AI credit $0, auto-reload off, paid add-ons off. Neon Free $0/month; no paid trial, credit purchase, or upgrade selected.
- Two empty, unlinked Vercel projects: `altura-portfolio` (Next.js, repository root) and `altura-portfolio-api` (NestJS, `backend`). Node 24, basic builds; backend Frankfurt `fra1`, Fluid Compute enabled. Project model-training data sharing disabled.
- Frontend **5** Production variables saved: four configuration entries and the secret proxy key. Backend **25** Production variables saved as Secret, including the pooled database URL and fresh JWT/proxy/cron/admin values. No Preview or Development scope receives these values. No outbound email or real payment credentials supplied.
- Reserved production aliases: `https://altura-portfolio-joujou.vercel.app` and `https://altura-portfolio-api-joujou.vercel.app`. These are **reserved addresses, not working live demos**.
- [Eligibility assessment](VERCEL_ELIGIBILITY.md): current rules plus closely matching Vercel Staff guidance support strictly personal, noncommercial portfolio use. This is not individual binding authorization. Optional inquiry prepared, not posted; Community Help is the appropriate Hobby non-billing channel.
- Approved local implementation and validation retained; no redesign or application feature additions during provisioning.

## Final deployment checklist — requires explicit publication approval

1. Owner approves making the portfolio application public at the reserved frontend address, with a network-accessible authenticated API, on the verified free plans. Approval also covers the one-time synthetic provisioning of the new dedicated `altura_demo` database.
2. Authorize the Vercel GitHub app for **this private repository only** if its OAuth/installation screen requires interaction. Connect both projects to `main`; connection may trigger deployment and therefore waits for approval.
3. Recheck source/secrets and database target. Provision using the direct TLS connection and `DEMO_PROVISION_EMPTY=true`; refuse populated tables. Apply migrations and synthetic seed once. Never run migration/seed in Vercel builds or previews.
4. Deploy backend and frontend using existing configurations and saved Production variables. Verify provider builds; resolve any hosted-only errors before calling the demo ready. Keep repository private and preview protection; allow recruiter access to the production storefront without a Vercel account. Preserve API proxy and cron authentication.
5. Verify fresh-session HTTPS, public browsing without backend warmup, product/search/media/mobile, isolated demo login, cookies, carts, simulated payment, persisted orders, ownership isolation, admin views and server-side 403 on writes. Verify cron authentication/cleanup, cold starts, database persistence through redeployment, and Git-triggered updates.
6. Report actual working URL, deployment IDs/results and limitations. Free quotas, Neon cold starts and no SLA remain; monitor limits, avoid real commerce/data, and reassess eligibility if purpose changes.

No public deployment, GitHub hosting integration, or Community post was performed during preparation. Account authorization may still require the owner; all publication and live verification steps remain pending.
