# Media is pre-sized AVIF served as the site's static files, read through a committed manifest

The site has to stay at €0, with no card on the Cloudflare account, so we do not
use Cloudflare Images, Next.js image optimisation or R2: the first two
transform images on request, which is paid or too heavy for a free-plan Worker,
and R2 cannot be turned on without a payment method.

What we do instead:

- **Pre-sized AVIF.** A local script turns each original photo into AVIF files
  at fixed widths (480, 960, 1440, 1920, plus the original width when the photo
  is narrower than 1920).
- **Content-hashed names.** Each file is named after a hash of its source
  bytes, so the name changes whenever the photo changes. That makes every file
  immutable: it is served with a one-year `Cache-Control` and never needs
  purging.
- **Committed files, served as static assets.** The AVIF (and the audio) are
  written to `public/media/` and committed. The build copies them into the
  Worker's static assets, under `/media/` on the site's own domain. Cloudflare
  serves static assets free and without a request limit, so no traffic peak can
  stop the pictures.
- **A committed manifest.** The script records every image in a JSON manifest
  that is committed to the repo. Pages import it at build time.
- **A pure loader.** `next/image` uses a custom loader that builds the URL from
  the key and the width alone. It does not import the manifest, which keeps the
  manifest out of the client bundle.

The originals never enter git.

## Consequences

- The repo carries the generated media: about 56 MB for the first 111 photos.
  Each replaced photo adds its new files; `pnpm media:images` deletes the old
  ones from the working tree, but git history keeps them.
- The manifest and `public/media/` have to be committed together after every
  media run, or pages will point at files that do not exist.
- A Worker version holds at most 20,000 static files of 25 MiB each (free plan).

## Considered options

- **One R2 bucket with a public URL** (this ADR's first version). Rejected: R2
  needs a payment method on the account, which the owner does not want.
- **ImageKit or Cloudinary free plans**, which resize on request from
  `next/image`. Rejected: their free plans cap monthly traffic, and past the cap
  the pictures stop loading until the next month.
- **Store one original and resize on demand, as allonfire does** (imgproxy
  behind an nginx cache, with signed links). Rejected: it needs a server, which
  the free Workers plan does not give us.
- **AVIF with a WebP fallback.** Rejected: without a server nothing can pick a
  format per browser, and a hand-written `<picture>` would replace `next/image`.
  AVIF alone, like allonfire's stored pictures, leaves out only Safari before
  version 16.
