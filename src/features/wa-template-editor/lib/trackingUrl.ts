const SLUG_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const SLUG_LENGTH = 6;

/** warcs generateAlphaNumericChar(6): the sample value of a tracking URL. */
export const randomSlug = () =>
  Array.from(
    { length: SLUG_LENGTH },
    () => SLUG_CHARS[Math.floor(Math.random() * SLUG_CHARS.length)],
  ).join("");

const join = (domain: string, tail: string) =>
  `${domain}${domain.endsWith("/") ? "" : "/"}${tail}`;

/** domain/{{1}} (sent as the URL) and domain/slug (sent as the example). */
export function trackingUrls(domain: string, slug: string) {
  return { url: join(domain, "{{1}}"), sampleUrl: join(domain, slug) };
}

/** Domain + slug back from a stored button (edit mode). */
export function parseTracking(
  url: string,
  sampleUrl: string,
  domains: string[],
) {
  const domain = domains.find((d) => url.startsWith(d)) ?? null;
  const slug = domain ? sampleUrl.replace(domain, "").replace(/^\//, "") : "";
  return { domain, slug: slug || randomSlug() };
}
