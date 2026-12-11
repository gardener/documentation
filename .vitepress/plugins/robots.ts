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
    return ['User-agent: *', 'Disallow: /', ''].join('\n')
  }

  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${hostname}/sitemap.xml`, ''].join('\n')
}
