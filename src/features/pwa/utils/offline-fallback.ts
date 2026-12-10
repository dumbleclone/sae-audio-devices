/**
 * allonfire's offlineFallback: the worker's answer to a page load the network
 * failed, the precached Offline page of the URL's language (its first
 * segment), else the default language's, which is also what a URL with no
 * language is (Italian has no prefix). Workbox copies this function's source
 * into `sw.js` without its module, so it reads only `globalThis.SAE_PWA`,
 * `caches` and `URL`. `ignoreSearch`: the precache keys carry Workbox's
 * revision parameter.
 */
export const offlineFallback = async ({ request }: { request: Request }) => {
  const settings = globalThis.SAE_PWA;
  if (!settings) {
    return;
  }
  const [, first] = new URL(request.url).pathname.split("/");
  const own = await caches.match(`/${first}${settings.offline}`, {
    ignoreSearch: true,
  });
  return (
    own ??
    caches.match(`/${settings.defaultLanguage}${settings.offline}`, {
      ignoreSearch: true,
    })
  );
};
