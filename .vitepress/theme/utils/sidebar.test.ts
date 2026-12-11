import { test } from 'node:test'
import assert from 'node:assert/strict'

import { getManifestWeight, getWeightFromFile } from './sidebar.ts'

test('getManifestWeight resolves declared weights across link forms', () => {
  // The docforge manifest declares the deployment ordering (10..140); the page
  // files carry no frontmatter weight until the next aggregation run, so the
  // manifest must be the fallback source.
  assert.equal(getManifestWeight('gardener/deployment/setup_gardener'), 10)
  assert.equal(getManifestWeight('gardener/deployment/setup_gardener/'), 10) // trailing slash
  assert.equal(getManifestWeight('gardener/deployment/setup_gardener.md'), 10) // .md form
  assert.equal(getManifestWeight('gardener/deployment/getting_started_locally/'), 140)
  assert.equal(getManifestWeight('gardener/deployment/does_not_exist/'), null)
})

test('getWeightFromFile resolves trailing-slash links to the page file', () => {
  // Folder with an index.md (locally maintained section index, weight 30).
  assert.equal(getWeightFromFile('deploy/index.md', 'docs'), 30)
  assert.equal(getWeightFromFile('deploy/', 'docs'), 30)
  // Leaf file (no same-name folder): every link form resolves to the same page.
  assert.equal(getWeightFromFile('resources/videos/why-kubernetes', 'docs'), 10)       // bare
  assert.equal(getWeightFromFile('resources/videos/why-kubernetes.md', 'docs'), 10)    // .md
  assert.equal(getWeightFromFile('resources/videos/why-kubernetes/', 'docs'), 10)      // trailing slash
  assert.equal(getWeightFromFile('glossary/', 'docs'), 90)                             // top-level leaf
  // Unknown link -> null (no throw).
  assert.equal(getWeightFromFile('gardener/deployment/definitely_missing/', 'docs'), null)
})
