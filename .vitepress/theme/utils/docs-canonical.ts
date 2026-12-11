/**
 * Absolute canonical URL for a built page.
 *
 * `relativePath` is VitePress's post-rewrite source path, for example
 * `docs/getting-started/project/index.md` or `blog/2024/04/post.md`.
 * `basePath` is the deployment base (empty for the root deployment) and
 * `hostname` is the public origin, shared with the sitemap and robots.txt.
 */
export function canonicalUrl(relativePath: string, basePath: string, hostname: string): string {
  const route = relativePath
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '')
  const base = basePath.replace(/\/+$/, '')
  const path = `${base}/${route}`.replace(/\/{2,}/g, '/')
  const url = new URL(path, `${hostname.replace(/\/+$/, '')}/`)
  if (!url.pathname.endsWith('/')) url.pathname += '/'
  return url.href
}
