/**
 * Build the site's robots.txt.
 *
 * Cloudflare serves a content-signals prologue even when the site ships no
 * robots.txt, which leaves crawlers without a `Sitemap:` directive. Emitting a
 * real file at build time fixes that and keeps the sitemap host consistent with
 * `DOCS_SITEMAP_HOSTNAME`.
 */
export function createRobotsTxt(sitemapHostname: string, noindex = false): string {
  const hostname = sitemapHostname.replace(/\/+$/, '')

  if (noindex) {
    // Crawling has to stay allowed so crawlers can read the page-level
    // `noindex` meta tag; blocking them here would let them index the URL
    // without its content. The sitemap is omitted on purpose.
    return ['User-agent: *', 'Allow: /', ''].join('\n')
  }

  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${hostname}/sitemap.xml`, ''].join('\n')
}
