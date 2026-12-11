import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canonicalUrl } from './docs-canonical.ts'

test('canonical URLs use the sitemap host and clean trailing slashes', () => {
  assert.equal(
    canonicalUrl('docs/getting-started/project/index.md', '', 'https://gardener.cloud'),
    'https://gardener.cloud/docs/getting-started/project/',
  )
  assert.equal(canonicalUrl('index.md', '', 'https://gardener.cloud/'), 'https://gardener.cloud/')
  assert.equal(
    canonicalUrl('docs/foo/index.md', '/preview', 'https://docs.example.com/'),
    'https://docs.example.com/preview/docs/foo/',
  )
  assert.equal(
    canonicalUrl('blog/2024/04/post.md', '', 'https://gardener.cloud'),
    'https://gardener.cloud/blog/2024/04/post/',
  )
})
