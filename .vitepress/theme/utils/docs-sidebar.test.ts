import { test } from 'node:test'
import assert from 'node:assert/strict'
import { relative, join } from 'node:path'
import { collectMarkdownFiles } from '../../plugins/alias-redirects.ts'
import { rewriteDocsPagePath } from './docs-routes.ts'

import { generateEnhancedDocsSidebar } from '../docs-sidebar.ts'
import { hasMarkdownContent, getTaxonomyChildren } from './sidebar.ts'
import type { TaxonomySidebarItem } from './sidebar.ts'
import { isActive } from 'vitepress/dist/client/shared.js'

const sidebars = generateEnhancedDocsSidebar()
const root = sidebars['/docs/']

function flatten(items: TaxonomySidebarItem[]): TaxonomySidebarItem[] {
  return items.flatMap(item => [item, ...(item.items ? flatten(item.items) : [])])
}

test('all documentation pages use the seven-section navigation', () => {
  assert.deepEqual(Object.keys(sidebars), ['/docs/'])
  assert.deepEqual(
    root.items.map((item: TaxonomySidebarItem) => item.text),
    [
      'Documentation Home', 'Get Started', 'Manage & Troubleshoot Clusters',
      'Cluster Capabilities', 'Integrations', 'Operator Reference', 'For Developers',
    ],
  )
  assert.deepEqual(root.items.map((item: TaxonomySidebarItem) => item.collapsed),
    [undefined, false, false, true, true, true, true])
})

test('upstream articles are relocated under their new audience sections', () => {
  const items = flatten(root.items)
  const destinations = new Set(items.map(item => item.link))

  assert.ok(destinations.has('capabilities/shoot-operations/index.md'))
  assert.ok(destinations.has('deploy/operator-reference/index.md'))
  assert.ok(destinations.has('internals/api-reference/index.md'))
  assert.ok(destinations.has('internals/components/index.md'))
  assert.ok(destinations.has('integrations/extensions/index.md'))
  assert.ok(destinations.has('dashboard/index.md'))
  assert.ok(destinations.has('getting-started/cloud/create-shoot/index.md'))
  assert.ok(destinations.has('getting-started/cloud/get-kubeconfig/index.md'))
  assert.ok(!items.some(item => item.link?.startsWith('gardener/')))

  const byText = (text: string) =>
    items.find(item => item.text === text)

  // Operator-facing top-level gardener articles live with the platform
  // operators, not with the developers.
  const deploy = root.items.find((item: TaxonomySidebarItem) => item.text === 'Operator Reference')
  assert.deepEqual(deploy?.items?.map(item => item.text), ['Deployment & Configuration', 'Gardener Reference'])
  assert.ok(byText('Gardener Reference')?.items?.some(item => item.link === 'deploy/gardener-reference/managed_seed/index.md'))

  // New users start with the concepts, then follow the primary path: use an
  // existing landscape to create a Shoot. Operators run the "Operator
  // Quickstart" journey: install -> seed -> operate -> create a shoot -> manage.
  const getStarted = root.items.find((item: TaxonomySidebarItem) => item.text === 'Get Started')
  assert.deepEqual(
    getStarted?.items?.map(item => item.text),
    [
      'Gardener Concepts', 'Use a Gardener Landscape', 'Operator Quickstart',
    ],
  )
  assert.equal(getStarted?.items?.[0]?.link, 'getting-started/introduction/index.md')

  // The existing-landscape path is the primary journey, expanded by default.
  const cloud = getStarted?.items?.find((item: TaxonomySidebarItem) => item.text === 'Use a Gardener Landscape')
  assert.equal(cloud?.collapsed, false)
  assert.deepEqual(
    cloud?.items?.map(item => item.text),
    [
      'Get Access to a Project', 'Create a Shoot', 'Get the kubeconfig',
      'Shoot configuration options', 'Podrick and the Infinite Garden',
    ],
  )
  assert.equal(cloud?.items?.[0]?.link, 'getting-started/cloud/project/index.md')
  assert.ok(!cloud?.items?.some((item: TaxonomySidebarItem) => item.text === 'Dashboard'))

  // The operator journey is collapsed: install -> seed -> operate -> shoot -> manage.
  const operate = getStarted?.items?.find((item: TaxonomySidebarItem) => item.text === 'Operator Quickstart')
  assert.equal(operate?.link, undefined)
  assert.equal(operate?.collapsed, true)
  assert.deepEqual(
    operate?.items?.map(item => item.text),
    [
      'Install Gardener', 'Set Up Your First Seed', 'Operate Your Garden',
      'Create Your First Shoot', 'Manage Your Shoot',
    ],
  )
  assert.deepEqual(
    operate?.items?.find(item => item.text === 'Install Gardener')?.items?.map(item => item.text),
    ['Install Gardener with the Operator', 'Deploy Gardener Locally'],
  )
  assert.deepEqual(
    operate?.items?.find(item => item.text === 'Set Up Your First Seed')?.items?.map(item => item.text),
    ['A Seed on AWS', 'A Seed on GCP', 'A Seed on OpenStack', 'A Seed on Azure'],
  )
  assert.deepEqual(
    operate?.items?.find(item => item.text === 'Operate Your Garden')?.items?.map(item => item.link),
    ['guides/gardenctl/index.md', 'dashboard/index.md'],
  )

  // The developer section no longer carries the operator reference.
  const internals = root.items.find((item: TaxonomySidebarItem) => item.text === 'For Developers')
  assert.ok(!flatten(internals?.items ?? []).some(item => item.link?.startsWith('deploy/')))
})

test('the operator deployment reference is ordered by manifest weights', () => {
  // The deployment pages carry no weight in the page files until the next
  // aggregation run writes the manifest frontmatter in. The sidebar must
  // still sort by the weights declared in .docforge/documentation/.
  const deploy = root.items.find((item: TaxonomySidebarItem) => item.text === 'Operator Reference')
  const reference = deploy?.items?.find((item: TaxonomySidebarItem) => item.text === 'Deployment & Configuration')
  // Assert on links: the manifest can regenerate display titles, but the
  // pages they point at stay stable.
  const links = (reference?.items ?? []).map(item => item.link)

  assert.equal(links[0], 'deploy/operator-reference/setup_gardener/index.md')
  assert.equal(links.at(-1), 'deploy/operator-reference/getting_started_locally/index.md')
  assert.ok(
    links.indexOf('deploy/operator-reference/deploy_gardenlet/index.md') >
      links.indexOf('deploy/operator-reference/setup_gardener/index.md'),
  )
  assert.ok(
    links.indexOf('deploy/operator-reference/migration_v0_to_v1_source_file/index.md') <
      links.indexOf('deploy/operator-reference/getting_started_locally/index.md'),
  )
})

test('every sidebar link matches its rewritten page route', () => {
  // VitePress rewrites leaf pages to `<page>/index.md`. If a sidebar link does
  // not normalize to the same route, the current page is never highlighted and
  // its groups never auto-expand.
  const base = root.base as string
  const links = flatten(root.items).filter(
    item => item.link && !/^https?:/.test(item.link),
  )
  assert.ok(links.length > 0)
  for (const item of links) {
    const relativePath = `docs/${item.link!.replace(/^\//, '')}`
    assert.ok(
      isActive(relativePath, `${base}${item.link}`),
      `sidebar item "${item.text}" (${item.link}) is never marked active`,
    )
  }
})

test('route-specific legacy sidebars are not exposed', () => {
  assert.equal(sidebars['/docs/gardener/'], undefined)
  assert.equal(sidebars['/docs/getting-started/features/'], undefined)
})

test('every documentation page has a navigation entry, including moved leaf pages', async () => {
  const pages = await collectMarkdownFiles('hugo/content/docs')
  const links = new Set(flatten(root.items).map(item => item.link))
  const missing = pages
    .map(file => rewriteDocsPagePath(relative('hugo/content', file)).slice('docs/'.length))
    // The old Hugo documentation index is an archived link list. Its former
    // URL redirects to /docs/, and the sidebar deliberately does not expose it.
    .filter(link => link !== 'deploy/gardener-reference/index.md')
    .filter(link => !links.has(link))

  assert.deepEqual(missing, [])
})

test('every sidebar link resolves to an existing documentation page', async () => {
  const pages = await collectMarkdownFiles('hugo/content/docs')
  const existing = new Set(
    pages
      .map(file => rewriteDocsPagePath(relative('hugo/content', file)).slice('docs/'.length))
      .filter(Boolean),
  )
  const dead = flatten(root.items)
    .map(item => item.link)
    .filter(link => link !== undefined && !existing.has(link))

  assert.deepEqual(dead, [])
})

// Regression: config.mts transformPageData must resolve pageData.filePath
// against srcDir before calling hasMarkdownContent. Without the join, the
// file read fails, hasMarkdownContent returns true via its catch, and empty
// aggregator indexes (FAQ, Shoot, Shoot Operations, ...) render blank instead
// of listing their children.
test('empty aggregator indexes resolve to a non-empty child list', () => {
  const srcDir = 'hugo/content'
  const aggregators = [
    'docs/faq/index.md',
    'docs/gardener/shoot/index.md',
    'docs/gardener/shoot-operations/index.md',
  ]
  for (const source of aggregators) {
    const resolved = join(srcDir, source)
    assert.equal(hasMarkdownContent(resolved), false, `${source} should be an empty aggregator`)
    const rewritten = rewriteDocsPagePath(source)
    const children = getTaxonomyChildren(rewritten, sidebars)
    assert.ok(children && children.length > 0, `${rewritten} should list its children`)
  }
})
