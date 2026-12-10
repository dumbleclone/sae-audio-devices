# Every page is pre-rendered and served from Workers static assets

The site runs on the Cloudflare Workers free plan through OpenNext:

- Every route is built ahead of time with `generateStaticParams`. The one
  exception is the catch-all `[locale]/[...rest]`, which answers any path no
  page claims with the localized 404. Its paths cannot be listed ahead of
  time, so the Worker renders it on demand; it reads and writes nothing, so it
  needs no cache or binding.
- The incremental cache is the read-only `staticAssetsIncrementalCache`.
- There is no KV, D1, Durable Object, R2 incremental cache or queue.

A showcase changes only when it is deployed, so on-demand revalidation buys
nothing and adds cost and moving parts.

Add R2 and D1 only if the site ever needs content to change without a deploy.
The Worker must stay under 3 MiB gzipped, which rules out heavy server-side
dependencies.
