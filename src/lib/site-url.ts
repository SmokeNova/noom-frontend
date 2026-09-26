/** Canonical public origin for metadata. Keep it separate from the private API URL. */
export function siteUrl(): URL {
  const value = process.env.SITE_URL ?? "http://localhost:3000";
  const url = new URL(value);
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be an origin without a path, query, or fragment");
  }
  return url;
}
