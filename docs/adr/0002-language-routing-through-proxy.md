# Language routing goes through `proxy.ts`, which is experimental on OpenNext

Italian is the default language and is served at `/`; English lives under
`/en`. The routing is next-intl's `localePrefix: "as-needed"`, run by
`src/proxy.ts`, as in allonfire.

On `@opennextjs/cloudflare`, support for Node middleware (`proxy.ts`) is
experimental (it arrived in 1.20.3). We accepted that to keep allonfire's
structure and clean Italian URLs.

## Considered options

- **Always prefix the language, with no proxy** (`/it`, `/en`, and `/`
  redirecting to `/it`). Fully static and the most robust choice. Rejected for
  now, but it is the fallback.
- **`middleware.ts`**. Rejected: the name is deprecated in Next 16, and
  OpenNext does not support the edge runtime.

## Consequences

- If the proxy misbehaves on Workers, switch to the fallback:
  1. delete `src/proxy.ts`;
  2. set `localePrefix: "always"`;
  3. add the `/` → `/it` redirect in `next.config.ts`.

  Pages and translations do not change.
- Page addresses are translated per language (`/amplificatori`,
  `/en/amplifiers`) through next-intl's `pathnames`, which the proxy rewrites.
  The fallback above then also needs one rewrite per translated address in
  `next.config.ts`.
