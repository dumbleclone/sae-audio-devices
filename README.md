<p align="center">
  <img src="docs/assets/sae-audio-devices.svg" width="240" alt="SAE Audio Devices logo" />
</p>

<h3 align="center">SAE Audio Devices 🎸</h3>

<br />

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/next--intl-i18n-007ACC?logoColor=white" alt="next-intl" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Biome-linter-60A5FA?logo=biome&logoColor=white" alt="Biome" />
  <img src="https://img.shields.io/badge/pnpm-9-F69220?logo=pnpm&logoColor=white" alt="pnpm" />
  <img src="https://img.shields.io/badge/Node-24-339933?logo=node.js&logoColor=white" alt="Node" />
</p>

---

## 🎸 About

The showcase site of SAE Audio Devices, Sergio Assolari's workshop near Bergamo: hand-built valve amplifiers and speaker cabinets. In Italian and English, installable as a PWA. Nothing is sold through the site.

## 🗂️ Project Structure

<p>
  <img src="https://img.shields.io/badge/GitHub_Actions-CI-2088FF?logo=githubactions&logoColor=white" alt="GitHub Actions" />
  <img src="https://img.shields.io/badge/Vitest-4-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/Playwright-e2e-2EAD33" alt="Playwright" />
  <img src="https://img.shields.io/badge/Husky-hooks-000?logo=git&logoColor=white" alt="Husky" />
</p>

```
sae-audio-devices/
  src/
    app/                  Next.js App Router pages
    features/             One folder per feature (catalog, hero, i18n, message, ...)
    shared/               Code the features share
  public/media/           Published photos and audio, served as static assets
  scripts/                Media pipeline, env files, CI checks
  e2e/                    Playwright tests
  env/                    Env file template for test and prod
  docs/                   Guides, decision records, design notes
  .github/                CI/CD workflows
```

## 🏗️ Infrastructure

| Component | Stack |
|-----------|-------|
| ☁️ **Hosting** | Cloudflare Workers (free plan), through OpenNext |
| 🖼️ **Media** | Static assets on the same Worker |
| 🤖 **Bot check** | Cloudflare Turnstile |
| ✉️ **Contact form** | Cloudflare Email Service |
| 🌐 **Domain** | `sae-audio.it`, registered at Dynadot, DNS on Cloudflare |
| 🔄 **CI/CD** | GitHub Actions |

### 🚢 Deploy

```mermaid
flowchart LR
  D[dev] -->|PR| T[test] -->|PR| P[prod]
```

A push to `test` or `prod` deploys that environment's Worker. Setup, secrets and
going live: [Deployment](docs/guides/deployment.md).

## 🔗 Services

- 🐙 **GitHub**: Code, issues, CI/CD
  - [Repository](https://github.com/dumbleclone/sae-audio-devices)
  - [Issues](https://github.com/dumbleclone/sae-audio-devices/issues)
  - [Actions](https://github.com/dumbleclone/sae-audio-devices/actions)
  - [Environments](https://github.com/dumbleclone/sae-audio-devices/settings/environments)
- ☁️ **Cloudflare**: Workers, Turnstile, DNS, Email Routing
  - [Dashboard](https://dash.cloudflare.com)
  - [Worker prod](https://dash.cloudflare.com/?to=/:account/workers/services/view/sae-audio-devices/production)
  - [Worker test](https://dash.cloudflare.com/?to=/:account/workers/services/view/sae-audio-devices-test/production)
  - [DNS](https://dash.cloudflare.com/?to=/:account/sae-audio.it/dns/records)
  - [Email Routing](https://dash.cloudflare.com/?to=/:account/email-service/routing)
  - [Redirect Rules](https://dash.cloudflare.com/?to=/:account/sae-audio.it/rules/redirect-rules)
  - [Security rules](https://dash.cloudflare.com/?to=/:account/sae-audio.it/security/security-rules)
  - [Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile)
- 🌐 **Dynadot**: Registrar of `sae-audio.it`, nameservers on Cloudflare
  - [Domains](https://www.dynadot.com/account/domain/name/list.html)

| Environment | Address |
|-------------|---------|
| 🧪 test | https://sae-audio-devices-test.dumbleclone.workers.dev |
| 🚀 prod | https://sae-audio.it |

## 📚 Docs

| You want to | Read |
|-------------|------|
| learn the words the project uses | [CONTEXT.md](CONTEXT.md) |
| know what the site is for | [PRODUCT.md](PRODUCT.md) |
| work on the look | [DESIGN.md](DESIGN.md) |
| write code | [Conventions](docs/guides/conventions.md) · [Code style](docs/guides/code-style.md) |
| write or run tests | [Testing](docs/guides/testing.md) |
| ship, or change secrets and media | [Deployment](docs/guides/deployment.md) |
| know why something is built this way | [Decision records](docs/adr/) |

---

<p align="center">
  Made with ❤️ and way too many valves
</p>
