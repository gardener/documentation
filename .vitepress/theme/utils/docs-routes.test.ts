import { test } from 'node:test'
import assert from 'node:assert/strict'

import { rewriteDocsPagePath, rewriteDocsRoute } from './docs-routes.ts'

test('moves legacy content routes into the seven-section structure', () => {
  assert.equal(
    rewriteDocsRoute('docs/gardener/shoot-operations/index.md'),
    'docs/capabilities/shoot-operations/index.md',
  )
  assert.equal(
    rewriteDocsRoute('docs/gardener/deployment/setup_gardener.md'),
    'docs/deploy/operator-reference/setup_gardener.md',
  )
  assert.equal(
    rewriteDocsRoute('docs/extensions/infrastructure-extensions/index.md'),
    'docs/integrations/extensions/infrastructure-extensions/index.md',
  )
  assert.equal(
    rewriteDocsRoute('/hugo/content/docs/gardener/shoot-operations/index.md'),
    'docs/capabilities/shoot-operations/index.md',
  )
})

test('rewrites moved pages using VitePress clean Markdown route keys', () => {
  assert.equal(
    rewriteDocsPagePath('docs/getting-started/local/setup.md'),
    'docs/getting-started/local/setup/index.md',
  )
  assert.equal(
    rewriteDocsPagePath('docs/dashboard/index.md'),
    'docs/dashboard/index.md',
  )
  assert.equal(
    rewriteDocsPagePath('docs/gardener/shoot-operations/shoot_operations.md'),
    'docs/capabilities/shoot-operations/shoot_operations/index.md',
  )
  assert.equal(
    rewriteDocsPagePath('docs/getting-started/cloud/index.md'),
    'docs/getting-started/cloud/index.md',
  )
  assert.equal(
    rewriteDocsPagePath('docs/getting-started/cloud/create-shoot.md'),
    'docs/getting-started/cloud/create-shoot/index.md',
  )
})

test('moves the local-start and internal reference pages to their new sections', () => {
  assert.equal(
    rewriteDocsRoute('docs/gardener/deployment/getting_started_locally.md'),
    'docs/deploy/operator-reference/getting_started_locally.md',
  )
  assert.equal(
    rewriteDocsRoute('docs/getting-started/architecture.md'),
    'docs/internals/architecture.md',
  )
  assert.equal(
    rewriteDocsRoute('docs/gardener/'),
    'docs/deploy/gardener-reference/',
  )
})

test('keeps user-facing getting-started pages on their original routes', () => {
  // The concepts introduction stays where the file lives: it is the entry
  // point of the Get Started journey, not internal material.
  assert.equal(
    rewriteDocsRoute('docs/getting-started/introduction.md'),
    'docs/getting-started/introduction.md',
  )
  assert.equal(
    rewriteDocsRoute('docs/getting-started/podrick-and-the-infinite-garden.md'),
    'docs/getting-started/podrick-and-the-infinite-garden.md',
  )
})

test('moves the gardener top-level articles into the operator reference section', () => {
  assert.equal(
    rewriteDocsRoute('docs/gardener/managed_seed.md'),
    'docs/deploy/gardener-reference/managed_seed.md',
  )
  assert.equal(
    rewriteDocsPagePath('docs/gardener/upgrade-gardener.md'),
    'docs/deploy/gardener-reference/upgrade-gardener/index.md',
  )
})

test('keeps the short and detailed Shoot guides on separate routes', () => {
  assert.equal(
    rewriteDocsPagePath('docs/getting-started/shoots.md'),
    'docs/getting-started/cloud/shoot-options/index.md',
  )
})
