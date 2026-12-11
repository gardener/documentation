import type { SiteConfig } from 'vitepress'
import type { ViteDevServer } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import fs from 'node:fs/promises'
import matter from 'gray-matter'
import path from 'path'

import { rewriteDocsPagePath } from '../theme/utils/docs-routes.ts'
import { STATIC_REDIRECTS, PREFIX_REDIRECTS } from './redirects.ts'
export type { PrefixRedirect } from './redirects.ts'

export type AliasEntry = {
  // Original casing; the map key is lowercased for lookups only.
  aliasPath: string
  sourcePath: string
  targetPath: string
}

export const createRedirectHtml = (targetPath: string, noindex = false) => {
  const escapedTarget = escapeHtml(targetPath)
  const serializedTarget = JSON.stringify(targetPath).replace(/</g, '\\u003c')
  // Redirect stubs carry no content of their own; on staging builds they must
  // not be indexed either (same DOCS_NOINDEX switch as transformHead in config.mts).
  const robotsMeta = noindex ? '\n    <meta name="robots" content="noindex, nofollow">' : ''

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Redirecting...</title>${robotsMeta}
    <meta http-equiv="refresh" content="0; url=${escapedTarget}">
    <link rel="canonical" href="${escapedTarget}">
    <script defer data-domain="gardener.cloud" data-api="/pa/event" src="/pa/script.js"></script>
    <script>
      try { window.plausible && window.plausible('404 Redirect', { props: { path: window.location.pathname, target: ${serializedTarget} }, interactive: false }) } catch (e) {}
      window.location.replace(${serializedTarget}+window.location.search+window.location.hash)
    </script>
  </head>
  <body>
    <p>Redirecting to <a href="${escapedTarget}">${escapedTarget}</a>.</p>
  </body>
</html>
`
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function normalizeUrlPath(rawValue: string): string {
  const trimmed = rawValue.trim()
  if (!trimmed) return '/'

  const withoutFragments = trimmed.split('#', 1)[0]?.split('?', 1)[0] ?? ''
  const withLeadingSlash = withoutFragments.startsWith('/') ? withoutFragments : `/${withoutFragments}`
  const collapsedSlashes = withLeadingSlash.replace(/\/+/g, '/')

  if (collapsedSlashes === '/') return '/'

  if (collapsedSlashes.endsWith('.html')) {
    return collapsedSlashes
  }

  const withoutTrailingSlash = collapsedSlashes.replace(/\/+$/, '')
  return `${withoutTrailingSlash}/`
}

function hasDotSegment(urlPath: string): boolean {
  if (urlPath === '/..' || urlPath.includes('/../')) return true
  return urlPath.split('/').some((segment) => segment === '.' || segment === '..')
}

function isWithinOutDir(outDir: string, candidatePath: string): boolean {
  const resolvedOutDir = path.resolve(outDir)
  const resolvedCandidate = path.resolve(candidatePath)
  const relative = path.relative(resolvedOutDir, resolvedCandidate)

  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)
}

function safeJoinOutDir(outDir: string, ...segments: string[]): string | null {
  const candidatePath = path.join(outDir, ...segments)
  return isWithinOutDir(outDir, candidatePath) ? candidatePath : null
}

function joinBasePath(base: string, routePath: string): string {
  const normalizedRoute = normalizeUrlPath(routePath)
  const normalizedBase = normalizeUrlPath(base || '/')

  if (normalizedBase === '/') return normalizedRoute
  if (normalizedRoute === '/') return normalizedBase

  return `${normalizedBase}${normalizedRoute.slice(1)}`
}

const isExternal = (url: string) => /^https?:\/\//i.test(url)

// External targets pass through untouched; internal ones get the site base and a trailing slash.
export function normalizeTargetUrl(rawTarget: string, basePath = '/'): string {
  const trimmed = rawTarget.trim()
  return isExternal(trimmed) ? trimmed : normalizeUrlPath(joinBasePath(basePath, trimmed))
}

// Mirrors Netlify's trailing-splat matching so `make dev` behaves like production.
export function matchPrefixRedirect(urlPath: string, basePath = '/'): string | null {
  const normalizedPath = normalizeUrlPath(urlPath)

  for (const rule of PREFIX_REDIRECTS) {
    const prefix = normalizeUrlPath(rule.from.replace(/\*$/, '')).toLowerCase()
    if (!normalizedPath.toLowerCase().startsWith(prefix)) continue
    return normalizeTargetUrl(rule.to.replace(':splat', normalizedPath.slice(prefix.length)), basePath)
  }

  return null
}

export function toRoutePath(relativeMdPath: string): string {
  const normalizedPath = relativeMdPath.replace(/\\/g, '/')
  if (!normalizedPath.toLowerCase().endsWith('.md')) return '/'

  const withoutExtension = normalizedPath.slice(0, -3)
  const fileName = path.posix.basename(withoutExtension).toLowerCase()

  if (fileName === 'index' || fileName === '_index') {
    const directory = path.posix.dirname(withoutExtension)
    return directory === '.' ? '/' : `/${directory}/`
  }

  return `/${withoutExtension}/`
}

function normalizeAliases(rawAliases: unknown): string[] {
  if (Array.isArray(rawAliases)) {
    return rawAliases
      .filter((alias): alias is string => typeof alias === 'string')
      .map((alias) => alias.trim())
      .filter(Boolean)
  }

  if (typeof rawAliases === 'string') {
    const trimmed = rawAliases.trim()
    return trimmed ? [trimmed] : []
  }

  return []
}

function toRedirectOutputPath(outDir: string, aliasPath: string): string | null {
  const normalizedAliasPath = normalizeUrlPath(aliasPath)
  if (normalizedAliasPath === '/') return null

  if (hasDotSegment(normalizedAliasPath)) {
    console.warn(`[aliases] Skipping alias "${aliasPath}" because it contains dot segments.`)
    return null
  }

  if (normalizedAliasPath.toLowerCase().endsWith('.html')) {
    return safeJoinOutDir(outDir, normalizedAliasPath.slice(1))
  }

  const relativeAliasPath = normalizedAliasPath.slice(1, -1)
  return safeJoinOutDir(outDir, ...relativeAliasPath.split('/'), 'index.html')
}

export async function collectMarkdownFiles(rootDir: string): Promise<string[]> {
  const results: string[] = []
  const entries = await fs.readdir(rootDir, { withFileTypes: true })
  entries.sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of entries) {
    const absolutePath = path.join(rootDir, entry.name)

    if (entry.isDirectory()) {
      results.push(...await collectMarkdownFiles(absolutePath))
      continue
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      results.push(absolutePath)
    }
  }

  return results
}

export type AliasCollectionResult = {
  redirects: Map<string, AliasEntry>
  warnings: string[]
}

// Routes whose legacy source page should not become the redirect target.
// `/docs/gardener/` used to be the Hugo documentation index. Its rewritten
// page is an archived link list, so send the old entry point to the current
// documentation home instead of to that page.
const LEGACY_ROUTE_TARGETS: Record<string, string> = {
  '/docs/gardener/': '/docs/',
}

export async function collectAliasEntries(srcDir: string, basePath: string): Promise<AliasCollectionResult> {
  const markdownFiles = await collectMarkdownFiles(srcDir)
  const redirects = new Map<string, AliasEntry>()
  const warnings: string[] = []
  const routes = new Map(
    markdownFiles.map((markdownFile) => {
      const sourcePath = path.relative(srcDir, markdownFile).replace(/\\/g, '/')
      return [toRoutePath(sourcePath), toRoutePath(rewriteDocsPagePath(sourcePath))]
    }),
  )
  const canonicalRoutes = new Set(Array.from(routes.values(), route => route.toLowerCase()))

  for (const [aliasPath, routePath] of routes) {
    const aliasKey = aliasPath.toLowerCase()
    if (canonicalRoutes.has(aliasKey)) continue
    const legacyTarget = LEGACY_ROUTE_TARGETS[aliasPath]
    redirects.set(aliasKey, {
      aliasPath,
      sourcePath: legacyTarget ? 'LEGACY_ROUTE_TARGETS' : 'VitePress rewrites',
      targetPath: normalizeTargetUrl(legacyTarget ?? routePath, basePath),
    })
  }

  const CONCURRENCY = 32
  for (let i = 0; i < markdownFiles.length; i += CONCURRENCY) {
    const batch = markdownFiles.slice(i, i + CONCURRENCY)
    const results = await Promise.all(
      batch.map(async (markdownFile) => {
        const markdown = await fs.readFile(markdownFile, 'utf8')
        const frontmatter = matter(markdown).data as Record<string, unknown>
        const aliases = normalizeAliases(frontmatter.aliases)
        return { markdownFile, aliases }
      }),
    )

    for (const { markdownFile, aliases } of results) {
      if (aliases.length === 0) continue

      const sourcePath = path.relative(srcDir, markdownFile).replace(/\\/g, '/')
      const originalRoute = toRoutePath(sourcePath)
      const routePath = routes.get(originalRoute) ?? originalRoute
      const targetPath = normalizeTargetUrl(routePath, basePath)

      for (const alias of aliases) {
        const normalizedAlias = normalizeUrlPath(alias)
        const aliasKey = normalizedAlias.toLowerCase()

        if (canonicalRoutes.has(aliasKey)) {
          const isAncestorOnIndex =
            /(?:^|\/)_?index\.md$/i.test(sourcePath) &&
            originalRoute.toLowerCase().startsWith(aliasKey)
          if (aliasKey !== routePath.toLowerCase() && !isAncestorOnIndex) {
            warnings.push(`Skipping alias "${normalizedAlias}" in "${sourcePath}" because it matches an existing page route.`)
          }
          continue
        }

        const existing = redirects.get(aliasKey)
        if (existing && existing.targetPath !== targetPath) {
          // Automatic rewrite redirects and the pinned legacy entry point take
          // precedence over per-page Hugo aliases that point at the same URL.
          if (existing.sourcePath === 'VitePress rewrites' || existing.sourcePath === 'LEGACY_ROUTE_TARGETS') continue
          warnings.push(`Skipping duplicate alias "${normalizedAlias}" in "${sourcePath}". Already mapped to "${existing.targetPath}" by "${existing.sourcePath}".`)
          continue
        }

        redirects.set(aliasKey, { aliasPath: normalizedAlias, sourcePath, targetPath })
      }
    }
  }

  for (const [rawAlias, rawTarget] of Object.entries(STATIC_REDIRECTS)) {
    const normalizedAlias = normalizeUrlPath(rawAlias)
    const aliasKey = normalizedAlias.toLowerCase()
    const targetPath = normalizeTargetUrl(routes.get(normalizeUrlPath(rawTarget)) ?? rawTarget, basePath)

    if (canonicalRoutes.has(aliasKey)) {
      warnings.push(`Skipping static redirect "${normalizedAlias}" because it matches an existing page route.`)
      continue
    }

    if (!redirects.has(aliasKey)) {
      redirects.set(aliasKey, { aliasPath: normalizedAlias, sourcePath: 'STATIC_REDIRECTS', targetPath })
    }
  }

  return { redirects, warnings }
}

// Emit plain 301 status codes by default: Cloudflare Workers cannot parse
// Netlify's forced-redirect suffix ("301!") and rejects the whole file.
// The static meta-refresh fallback pages that exist at every alias path
// keep aliases working on platforms that prefer the file over the rule.
// Set DOCS_REDIRECTS_FORCE=true to emit "301!" for Netlify-style force.
export function buildNetlifyRedirects(
  redirects: AliasEntry[],
  basePath = '/',
  force = process.env.DOCS_REDIRECTS_FORCE === 'true',
): string {
  const status = force ? '301!' : '301'
  const lines: string[] = ['# Auto-generated by .vitepress/plugins/alias-redirects.ts']

  for (const { aliasPath, targetPath } of redirects) {
    lines.push(`${normalizeUrlPath(joinBasePath(basePath, aliasPath))} ${targetPath} ${status}`)
  }

  for (const rule of PREFIX_REDIRECTS) {
    const from = `${normalizeUrlPath(joinBasePath(basePath, rule.from.replace(/\*$/, '')))}*`
    const to = rule.to.includes(':splat')
      ? `${normalizeTargetUrl(rule.to.replace(':splat', ''), basePath)}:splat`
      : normalizeTargetUrl(rule.to, basePath)
    lines.push(`${from} ${to} ${status}`)
  }

  lines.push('')
  return lines.join('\n')
}

export async function generateAliasRedirects(siteConfig: SiteConfig): Promise<void> {
  const basePath = typeof siteConfig.site.base === 'string' ? siteConfig.site.base : '/'
  const { redirects, warnings } = await collectAliasEntries(siteConfig.srcDir, basePath)

  const writtenAliases: { aliasPath: string; redirect: AliasEntry }[] = []

  for (const redirect of redirects.values()) {
    const { aliasPath } = redirect
    const redirectFilePath = toRedirectOutputPath(siteConfig.outDir, aliasPath)
    if (!redirectFilePath) continue

    if (!isWithinOutDir(siteConfig.outDir, redirectFilePath)) {
      console.warn(`[aliases] Refusing to write redirect for "${aliasPath}" outside outDir.`)
      continue
    }

    await fs.mkdir(path.dirname(redirectFilePath), { recursive: true })
    await fs.writeFile(redirectFilePath, createRedirectHtml(redirect.targetPath, process.env.DOCS_NOINDEX === 'true'), 'utf8')
    writtenAliases.push({ aliasPath, redirect })
  }

  writtenAliases.sort((a, b) => a.aliasPath.localeCompare(b.aliasPath))

  const netlifyRedirectsPath = path.join(siteConfig.outDir, '_redirects')
  await fs.writeFile(netlifyRedirectsPath, buildNetlifyRedirects(writtenAliases.map((w) => w.redirect), basePath), 'utf8')

  const reportFilePath = path.join(path.dirname(siteConfig.outDir), 'alias-redirects.txt')
  const reportBody = buildAliasReport(writtenAliases, warnings, basePath)
  await fs.mkdir(path.dirname(reportFilePath), { recursive: true })
  await fs.writeFile(reportFilePath, reportBody, 'utf8')

  const warningSuffix = warnings.length > 0 ? `, ${warnings.length} skipped` : ''
  console.info(`[aliases] ${writtenAliases.length} redirects generated${warningSuffix}. Full list: ${reportFilePath}`)
}

function buildAliasReport(
  writtenAliases: { aliasPath: string; redirect: AliasEntry }[],
  warnings: string[],
  basePath = '/',
): string {
  const lines: string[] = []

  lines.push(`# Prefix redirects (${PREFIX_REDIRECTS.length})`)
  for (const rule of PREFIX_REDIRECTS) {
    const target = rule.to.includes(':splat') ? rule.to : normalizeTargetUrl(rule.to, basePath)
    lines.push(`${rule.from} -> ${target}`)
  }
  lines.push('')

  lines.push(`# Alias redirects (${writtenAliases.length})`)
  for (const { aliasPath, redirect } of writtenAliases) {
    lines.push(`${aliasPath} -> ${redirect.targetPath}`)
  }

  if (warnings.length > 0) {
    lines.push('')
    lines.push(`# Warnings (${warnings.length})`)
    for (const warning of warnings) {
      lines.push(warning)
    }
  }

  lines.push('')
  return lines.join('\n')
}

function stripBasePath(pathname: string, basePath: string): string | null {
  const normalizedPathname = normalizeUrlPath(pathname)
  const normalizedBase = normalizeUrlPath(basePath || '/')

  if (normalizedBase === '/') {
    return normalizedPathname
  }

  const basePrefix = normalizedBase.slice(0, -1)
  if (normalizedPathname === basePrefix || normalizedPathname === normalizedBase) {
    return '/'
  }

  if (!normalizedPathname.startsWith(`${basePrefix}/`)) {
    return null
  }

  return normalizeUrlPath(normalizedPathname.slice(basePrefix.length))
}

export function createAliasRedirectDevPlugin(srcDir: string, basePath: string) {
  let cachedAliases: Promise<Map<string, AliasEntry>> | null = null

  const loadAliases = () => {
    if (!cachedAliases) {
      cachedAliases = collectAliasEntries(srcDir, basePath)
        .then((result) => result.redirects)
        .catch((error) => {
          cachedAliases = null
          throw error
        })
    }

    return cachedAliases
  }

  const invalidateAliases = () => {
    cachedAliases = null
  }

  return {
    name: 'vitepress-aliases-dev-redirects',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      const refreshOnMarkdownChange = (filePath: string) => {
        if (filePath.toLowerCase().endsWith('.md')) {
          invalidateAliases()
        }
      }

      server.watcher.on('add', refreshOnMarkdownChange)
      server.watcher.on('change', refreshOnMarkdownChange)
      server.watcher.on('unlink', refreshOnMarkdownChange)

      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          next()
          return
        }

        void (async () => {
          const requestUrl = new URL(req.url, 'http://localhost')
          if (requestUrl.pathname.toLowerCase().endsWith('.md')) {
            next()
            return
          }

          const pathWithoutBase = stripBasePath(requestUrl.pathname, basePath)
          if (!pathWithoutBase) {
            next()
            return
          }

          const aliasPath = normalizeUrlPath(pathWithoutBase)
          const aliases = await loadAliases()
          const targetPath = aliases.get(aliasPath.toLowerCase())?.targetPath ?? matchPrefixRedirect(aliasPath, basePath)

          if (!targetPath) {
            next()
            return
          }

          if (!isExternal(targetPath) && normalizeUrlPath(requestUrl.pathname).toLowerCase() === normalizeUrlPath(targetPath).toLowerCase()) {
            next()
            return
          }

          res.statusCode = 302
          res.setHeader('Location', targetPath + requestUrl.search)
          res.end()
        })().catch((error) => {
          const message = error instanceof Error ? error.message : String(error)
          console.warn(`[aliases] Dev redirect middleware error: ${message}`)
          next()
        })
      })

      void loadAliases()
        .then((aliases) => {
          console.info(`[aliases] ${aliases.size} redirects loaded.`)
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : String(error)
          console.warn(`[aliases] Failed to load aliases for dev redirects: ${message}`)
        })
    },
  }
}
