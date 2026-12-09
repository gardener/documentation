import { test } from 'node:test'
import assert from 'node:assert/strict'
import { relative } from 'node:path'
import { collectMarkdownFiles } from '../../plugins/alias-redirects.ts'
import { rewriteDocsPagePath } from './docs-routes.ts'

import { generateEnhancedDocsSidebar } from '../docs-sidebar.ts'
import type { TaxonomySidebarItem } from './sidebar.ts'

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
      'Cluster Capabilities', 'Integrations', 'For Platform Operators', 'For Developers',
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
  assert.ok(destinations.has('deploy/gardener-reference/index.md'))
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
  const deploy = root.items.find((item: TaxonomySidebarItem) => item.text === 'For Platform Operators')
  assert.deepEqual(deploy?.items?.map(item => item.text), ['Deployment & Configuration', 'Gardener Reference'])
  assert.ok(byText('Gardener Reference')?.items?.some(item => item.link === 'deploy/gardener-reference/managed_seed/index.md'))

  // New users start with the concepts, then follow the journey to run their
  // own Gardener: install -> seed -> operate -> create a shoot -> manage it.
  const getStarted = root.items.find((item: TaxonomySidebarItem) => item.text === 'Get Started')
  assert.deepEqual(
    getStarted?.items?.map(item => item.text),
    [
      'Gardener Concepts', 'Install Gardener', 'Set Up Your First Seed',
      'Operate Your Garden', 'Create Your First Shoot', 'Manage Your Shoot',
      'Use a Gardener Landscape',
    ],
  )
  assert.equal(getStarted?.items?.[0]?.link, 'getting-started/introduction/index.md')
  assert.deepEqual(
    getStarted?.items?.find(item => item.text === 'Install Gardener')?.items?.map(item => item.text),
    ['Install with the Gardener Operator', 'Run Gardener Locally'],
  )
  assert.deepEqual(
    getStarted?.items?.find(item => item.text === 'Set Up Your First Seed')?.items?.map(item => item.text),
    ['A Seed on AWS', 'A Seed on GCP', 'A Seed on OpenStack', 'A Seed on Azure'],
  )
  assert.deepEqual(
    getStarted?.items?.find(item => item.text === 'Operate Your Garden')?.items?.map(item => item.text),
    ['Gardenctl', 'Gardener Dashboard'],
  )

  // Using an existing landscape remains the alternative path, collapsed.
  const cloud = getStarted?.items?.find((item: TaxonomySidebarItem) => item.text === 'Use a Gardener Landscape')
  assert.deepEqual(
    cloud?.items?.map(item => item.text),
    [
      'Gardener Projects', 'Create a Shoot', 'Get the kubeconfig',
      'Shoot configuration options', 'Podrick and the Infinite Garden',
    ],
  )
  assert.equal(cloud?.items?.[0]?.link, 'getting-started/cloud/project/index.md')
  assert.ok(!cloud?.items?.some((item: TaxonomySidebarItem) => item.text === 'Dashboard'))

  // The developer section no longer carries the operator reference.
  const internals = root.items.find((item: TaxonomySidebarItem) => item.text === 'For Developers')
  assert.ok(!flatten(internals?.items ?? []).some(item => item.link?.startsWith('deploy/')))
})

test('the operator deployment reference is ordered by manifest weights', () => {
  // The deployment pages carry no weight in the page files until the next
  // aggregation run writes the manifest frontmatter in. The sidebar must
  // still sort by the weights declared in .docforge/documentation/.
  const deploy = root.items.find((item: TaxonomySidebarItem) => item.text === 'For Platform Operators')
  const reference = deploy?.items?.find((item: TaxonomySidebarItem) => item.text === 'Deployment & Configuration')
  const texts = (reference?.items ?? []).map(item => item.text)

  assert.equal(texts[0], 'Setup Gardener')
  assert.equal(texts.at(-1), 'Getting Started Locally')
  assert.ok(texts.indexOf('Deploy Gardenlet') > texts.indexOf('Setup Gardener'))
  assert.ok(texts.indexOf('Migration from Gardener v0 to v1') < texts.indexOf('Getting Started Locally'))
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
    .filter(link => !links.has(link))

  assert.deepEqual(missing, [])
})
