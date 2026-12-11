import type { AppHref } from "@/features/i18n/navigation";
import type { routing } from "@/features/i18n/routing";

type Pathname = keyof typeof routing.pathnames;

/** The pages whose address has a param (`/amplifiers/[model]`). */
type ParamPathname = Extract<Pathname, `${string}[${string}]`>;

const hasParam = (pathname: Pathname): pathname is ParamPathname =>
  pathname.includes("[");

const pageOf = (
  pathname: Pathname,
  params: Readonly<Record<string, string | string[] | undefined>>
): AppHref => {
  if (!hasParam(pathname)) {
    return pathname;
  }
  const { model } = params;
  if (typeof model !== "string") {
    throw new Error(`${pathname} needs a model, the address has none`);
  }
  return { params: { model }, pathname };
};

/**
 * The page at `pathname` as a `Link` takes it: a page with a param needs it
 * back, to be written in the other language. A param other than `model` does
 * not compile until it is carried here, and a page without its param throws.
 * `hash` (with its `#`) keeps the heading the visitor was reading.
 */
export const localizedHref = (
  pathname: Pathname,
  params: Readonly<Record<string, string | string[] | undefined>>,
  hash = ""
): AppHref => {
  const page = pageOf(pathname, params);
  if (!hash) {
    return page;
  }
  // next-intl keeps a `hash` its type does not name, so it is built apart
  // from the return.
  const withHash = {
    ...(typeof page === "string" ? { pathname: page } : page),
    hash,
  };
  return withHash;
};
