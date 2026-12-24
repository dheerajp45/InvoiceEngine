import { getSiteUrl } from "./seo";

/** Public page a client opens to view an invoice. */
export function shareUrlFor(publicId: string) {
  return `${getSiteUrl()}/share/${publicId}`;
}
