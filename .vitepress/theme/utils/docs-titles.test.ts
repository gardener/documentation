import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeDocTitle } from './docs-titles.ts'

test('normalizes acronym casing in generated titles', () => {
  assert.equal(normalizeDocTitle('Bring Your Own Vpc'), 'Bring Your Own VPC')
  assert.equal(normalizeDocTitle('Gcp Resource Labels'), 'GCP Resource Labels')
  assert.equal(normalizeDocTitle('Openstack Resource Tagging'), 'OpenStack Resource Tagging')
  assert.equal(normalizeDocTitle('Api Reference'), 'API Reference')
  assert.equal(normalizeDocTitle('Gateway Api Gateways'), 'Gateway API Gateways')
  assert.equal(normalizeDocTitle('CoreOS/FlatCar'), 'CoreOS/Flatcar')
  assert.equal(normalizeDocTitle('Getting started locally'), 'Getting Started Locally')
})

test('leaves already-normalized titles unchanged', () => {
  for (const title of ['Shoot Configuration Options', 'GCP Resource Labels', 'API Reference']) {
    assert.equal(normalizeDocTitle(title), title)
  }
})
