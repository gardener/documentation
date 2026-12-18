export type DocsRouteMove = {
  from: string
  to: string
}

const indexPattern = new RegExp(/\/?_?index\.md$/i)
export const DOCS_ROUTE_MOVES: DocsRouteMove[] = [
  { from: 'docs/getting-started/architecture.md', to: 'docs/internals/architecture.md' },
  { from: 'docs/getting-started/ca-components.md', to: 'docs/internals/control-plane-components.md' },
  { from: 'docs/getting-started/common-pitfalls.md', to: 'docs/guides/common-pitfalls.md' },
  { from: 'docs/getting-started/features/', to: 'docs/capabilities/features/' },
  { from: 'docs/getting-started/lifecycle.md', to: 'docs/capabilities/lifecycle.md' },
  { from: 'docs/getting-started/observability/', to: 'docs/capabilities/observability/' },
  { from: 'docs/getting-started/project.md', to: 'docs/getting-started/cloud/project.md' },
  { from: 'docs/getting-started/shoots.md', to: 'docs/getting-started/cloud/shoot-options.md' },
  { from: 'docs/gardener/deployment/', to: 'docs/deploy/operator-reference/' },
  { from: 'docs/gardener/api-reference/', to: 'docs/internals/api-reference/' },
  { from: 'docs/gardener/concepts/', to: 'docs/internals/concepts/' },
  { from: 'docs/gardener/extensions/', to: 'docs/internals/extensions/' },
  { from: 'docs/gardener/advanced/', to: 'docs/internals/advanced/' },
  { from: 'docs/gardener/autoscaling/', to: 'docs/capabilities/autoscaling/' },
  { from: 'docs/gardener/monitoring/', to: 'docs/capabilities/observability/operator-reference/' },
  { from: 'docs/gardener/networking/', to: 'docs/capabilities/networking/' },
  { from: 'docs/gardener/project/', to: 'docs/capabilities/projects/' },
  { from: 'docs/gardener/security/', to: 'docs/capabilities/security/' },
  { from: 'docs/gardener/shoot-operations/', to: 'docs/capabilities/shoot-operations/' },
  { from: 'docs/gardener/shoot/', to: 'docs/capabilities/shoots/' },
  { from: 'docs/extensions/', to: 'docs/integrations/extensions/' },
  { from: 'docs/other-components/', to: 'docs/internals/components/' },
  { from: 'docs/gardenctl-v2/', to: 'docs/guides/gardenctl/' },
  { from: 'docs/faq/', to: 'docs/guides/faq/' },
  { from: 'docs/glossary.md', to: 'docs/guides/glossary.md' },
  { from: 'docs/resources/', to: 'docs/guides/resources/' },
  { from: 'docs/security-and-compliance/', to: 'docs/capabilities/security/compliance/' },
  { from: 'docs/gardener/', to: 'docs/deploy/gardener-reference/' },
]

export function rewriteDocsRoute(id: string): string {
  const normalized = id.replace(/\\/g, '/')
  const docsMarker = normalized.startsWith('docs/') ? 0 : normalized.indexOf('/docs/')
  if (docsMarker < 0) return normalized
  const docsOffset = docsMarker === 0 && normalized.startsWith('docs/')
    ? 0
    : docsMarker + 1

  const docsRelativePath = normalized.slice(docsOffset)
  const move = DOCS_ROUTE_MOVES.find(({ from }) =>
    from.endsWith('/')
      ? docsRelativePath.startsWith(from)
      : docsRelativePath === from,
  )

  if (!move) return normalized

  return `${move.to}${docsRelativePath.slice(move.from.length)}`
}

export function rewriteDocsPagePath(id: string): string {
  const relocated = rewriteDocsRoute(id)
  if (!indexPattern.test(relocated) && relocated.endsWith('.md')) {
    return relocated.slice(0, -3) + '/index.md'
  }

  return relocated
}
