# Every page is pre-rendered and served from Workers static assets

The site runs on the Cloudflare Workers free plan through OpenNext:

- Every route is built ahead of time with `generateStaticParams`. What cannot
  be listed ahead of time the Worker renders on demand, only to answer the
  localized 404: the catch-all `[locale]/[...rest]`, for any path no page
  claims, and a `[model]` page asked for a slug it does not have. Neither reads
  nor writes anything, so neither needs a cache or binding.
- The Worker also runs one Route Handler, `/api/message`, which sends a
  Message from Home's Contact (ADR 0005). It reads one Worker secret,
  `BOT_CHECK_SECRET_KEY`, and the `EMAIL` binding.
- The incremental cache is the read-only `staticAssetsIncrementalCache`.
- There is no KV, D1, Durable Object, R2 incremental cache or queue.

A showcase changes only when it is deployed, so on-demand revalidation buys
nothing and adds cost and moving parts.

Add R2 and D1 only if the site ever needs content to change without a deploy.
The Worker must stay under 3 MiB gzipped, which rules out heavy server-side
dependencies.
