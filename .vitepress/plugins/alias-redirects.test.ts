import { test } from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  collectAliasEntries,
  collectMarkdownFiles,
  createRedirectHtml,
  matchPrefixRedirect,
  normalizeTargetUrl,
  buildNetlifyRedirects,
  toRoutePath,
} from './alias-redirects.ts'
import { rewriteDocsPagePath } from '../theme/utils/docs-routes.ts'
import { STATIC_REDIRECTS, PREFIX_REDIRECTS } from './redirects.ts'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const srcDir = path.join(repoRoot, 'hugo/content')

// Same route derivation the build uses, via the plugin's own exports (no re-implementation).
async function liveRoutes(): Promise<Set<string>> {
  const files = await collectMarkdownFiles(srcDir)
  return new Set(files.map((f) => toRoutePath(rewriteDocsPagePath(path.relative(srcDir, f))).toLowerCase()))
}

test('normalizeTargetUrl keeps external targets and adds base + trailing slash to internal ones', () => {
  assert.equal(
    normalizeTargetUrl('https://github.com/gardener/enhancements/tree/main/geps'),
    'https://github.com/gardener/enhancements/tree/main/geps',
  )
  assert.equal(normalizeTargetUrl('/docs/glossary'), '/docs/glossary/')
  assert.equal(normalizeTargetUrl('/docs/glossary', '/preview/'), '/preview/docs/glossary/')
  assert.equal(normalizeTargetUrl('/hardened_shoots_report.html'), '/hardened_shoots_report.html')
})

test('matchPrefixRedirect resolves proposals and legacy /documentation prefixes', () => {
  assert.equal(
    matchPrefixRedirect('/docs/proposals/0016-adminkubeconfig-subresource/readme/'),
    'https://github.com/gardener/enhancements/tree/main/geps',
  )
  assert.equal(matchPrefixRedirect('/documentation/030-architecture/'), '/docs/030-architecture/')
  assert.equal(
    matchPrefixRedirect('/Documentation/guides/applications/network-isolation/'),
    '/docs/guides/applications/network-isolation/',
  )
  // Collapsed slashes: a crafted splat cannot become a protocol-relative URL.
  assert.equal(matchPrefixRedirect('/documentation//evil.example/'), '/docs/evil.example/')
})

test('collectAliasEntries resolves smoke-test redirects with zero warnings', async () => {
  const { redirects, warnings } = await collectAliasEntries(srcDir, '/')

  assert.deepEqual(warnings, [])
  const target = (alias: string) => redirects.get(alias.toLowerCase())?.targetPath

  assert.equal(target('/docs/glossary/'), '/docs/guides/glossary/')
  assert.equal(target('/docs/gardener/'), '/docs/deploy/gardener-reference/')
  assert.equal(target('/docs/gardener/managed_seed/'), '/docs/deploy/gardener-reference/managed_seed/')
  assert.equal(target('/docs/gardener/shoot-operations/'), '/docs/capabilities/shoot-operations/')
  assert.equal(target('/docs/getting-started/shoots/'), '/docs/getting-started/cloud/shoot-options/')
  assert.equal(target('/docs/gardener/shoot-/'), '/docs/capabilities/shoots/')
  assert.equal(target('/about/'), '/')
  assert.equal(target('/hardend_shoots_report.html'), '/hardened_shoots_report.html')
})

test('createRedirectHtml omits robots meta by default and adds noindex when requested', () => {
  const plain = createRedirectHtml('/docs/guides/glossary/')
  assert.doesNotMatch(plain, /name="robots"/)

  const staged = createRedirectHtml('/docs/guides/glossary/', true)
  assert.match(staged, /<meta name="robots" content="noindex, nofollow">/)
  // The redirect itself must be intact in both variants.
  for (const html of [plain, staged]) {
    assert.match(html, /<meta http-equiv="refresh" content="0; url=\/docs\/guides\/glossary\/">/)
    assert.match(html, /<link rel="canonical" href="\/docs\/guides\/glossary\/">/)
  }
})

test('buildNetlifyRedirects emits plain 301s by default (Cloudflare-compatible)', () => {
  const body = buildNetlifyRedirects([{ aliasPath: '/about/', sourcePath: 'STATIC_REDIRECTS', targetPath: '/' }])
  assert.match(body, /^\/about\/ \/ 301$/m)
  assert.match(body, /^\/docs\/proposals\/\* https:\/\/github\.com\/gardener\/enhancements\/tree\/main\/geps 301$/m)
  assert.match(body, /^\/documentation\/\* \/docs\/:splat 301$/m)
  assert.doesNotMatch(body, /301!/)
})

test('buildNetlifyRedirects emits forced 301s when force is requested (Netlify)', () => {
  const body = buildNetlifyRedirects(
    [{ aliasPath: '/about/', sourcePath: 'STATIC_REDIRECTS', targetPath: '/' }],
    '/',
    true,
  )
  assert.match(body, /^\/about\/ \/ 301!$/m)
  assert.match(body, /^\/documentation\/\* \/docs\/:splat 301!$/m)
})

test('generated redirect targets resolve to live routes', async () => {
  const routes = await liveRoutes()

  const isLiveTarget = (target: string): boolean => {
    // External and the root page are always valid.
    if (/^https?:\/\//i.test(target) || target === '/') return true
    // Static report files live in dist/, not as markdown routes; trust them.
    if (target.toLowerCase().endsWith('.html')) return true
    // A chained target that is itself a prefix redirect is fine.
    if (matchPrefixRedirect(target)) return true
    return routes.has(target.toLowerCase())
  }

  const { redirects } = await collectAliasEntries(srcDir, '/')
  const broken = [...redirects.values()].filter(({ targetPath }) => !isLiveTarget(targetPath))
  assert.deepEqual(
    broken,
    [],
    `Redirect targets without a matching page: ${broken.map(({ aliasPath, targetPath }) => `${aliasPath} -> ${targetPath}`).join(', ')}`,
  )
})

test('no STATIC_REDIRECTS source is itself a live page (would shadow real content)', async () => {
  const routes = await liveRoutes()

  const shadowing = Object.keys(STATIC_REDIRECTS).filter(
    (from) => !from.toLowerCase().endsWith('.html') && routes.has(from.toLowerCase()),
  )
  assert.deepEqual(shadowing, [], `STATIC_REDIRECTS sources that shadow real pages: ${shadowing.join(', ')}`)
})

test('every PREFIX_REDIRECTS base target resolves to a live route (no redirect-to-404)', async () => {
  const routes = await liveRoutes()

  // Resolve the prefix against its own `from` so `:splat` collapses to the base section target.
  const broken = PREFIX_REDIRECTS.filter((rule) => {
    const target = matchPrefixRedirect(rule.from.replace(/\*$/, ''))
    if (!target) return true
    if (/^https?:\/\//i.test(target) || target === '/') return false
    return !routes.has(target.toLowerCase())
  })

  assert.deepEqual(
    broken,
    [],
    `PREFIX_REDIRECTS base targets without a matching page: ${broken.map((r) => `${r.from} -> ${r.to}`).join(', ')}`,
  )
})
