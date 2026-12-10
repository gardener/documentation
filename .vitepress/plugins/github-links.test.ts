import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import { buildGithubLinkMap, resolveGithubLink, githubLinksPlugin } from './github-links.ts'

function writeFile(root: string, rel: string, content: string) {
  const abs = path.join(root, rel)
  fs.mkdirSync(path.dirname(abs), { recursive: true })
  fs.writeFileSync(abs, content)
}

function managed(subdir: string, to: string, branch = 'master') {
  return [
    '---',
    "github_repo: 'https://github.com/gardener/gardener'",
    `github_subdir: ${subdir}`,
    'params:',
    `  github_branch: ${branch}`,
    'path_base_for_github_subdir:',
    `  to: ${to}`,
    '---',
    'body',
  ].join('\n')
}

function fixture(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'github-links-'))
  writeFile(root, 'docs/gardener/shoot-operations/shoot_credentials_rotation.md',
    managed('docs/usage/shoot-operations', 'shoot_credentials_rotation.md'))
  writeFile(root, 'docs/gardener/index.md', managed('docs', 'README.md'))
  writeFile(root, 'docs/gardener/api-reference/core.md', managed('docs/api-reference', 'core.md'))
  writeFile(root, 'docs/local.md', '---\ntitle: Local\n---\nbody')
  return root
}

const map = buildGithubLinkMap(fixture())
const gh = 'https://github.com/gardener/gardener'

test('maps a blob link to the website route of the aggregated file', () => {
  assert.equal(
    resolveGithubLink(`${gh}/blob/master/docs/usage/shoot-operations/shoot_credentials_rotation.md`, map),
    '/docs/gardener/shoot-operations/shoot_credentials_rotation/',
  )
})

test('keeps the anchor', () => {
  assert.equal(
    resolveGithubLink(`${gh}/blob/master/docs/usage/shoot-operations/shoot_credentials_rotation.md#shoot-credentials`, map),
    '/docs/gardener/shoot-operations/shoot_credentials_rotation/#shoot-credentials',
  )
})

test('ignores the ref, so other branches and tags resolve too', () => {
  assert.equal(
    resolveGithubLink(`${gh}/blob/v1.100.0/docs/api-reference/core.md`, map),
    '/docs/gardener/api-reference/core/',
  )
})

test('does not match a deeper unknown path by its suffix', () => {
  assert.equal(resolveGithubLink(`${gh}/blob/master/charts/docs/README.md`, map), null)
  assert.equal(resolveGithubLink(`${gh}/tree/master/example/docs`, map), null)
})

test('maps README.md and tree links of its directory to the section index', () => {
  assert.equal(resolveGithubLink(`${gh}/blob/master/docs/README.md`, map), '/docs/gardener/')
  assert.equal(resolveGithubLink(`${gh}/tree/master/docs`, map), '/docs/gardener/')
  assert.equal(resolveGithubLink(`${gh}/tree/master/docs/`, map), '/docs/gardener/')
})

test('tolerates a trailing slash after .md', () => {
  assert.equal(
    resolveGithubLink(`${gh}/blob/master/docs/api-reference/core.md/#core.gardener.cloud/v1beta1.Project`, map),
    '/docs/gardener/api-reference/core/#core.gardener.cloud/v1beta1.Project',
  )
})

test('leaves unknown, non-GitHub and source-view links untouched', () => {
  assert.equal(resolveGithubLink(`${gh}/blob/master/docs/not-aggregated.md`, map), null)
  assert.equal(resolveGithubLink('https://github.com/gardener/autoscaler/blob/master/FAQ.md', map), null)
  assert.equal(resolveGithubLink('https://gardener.cloud/docs/', map), null)
  // ?plain=1#L262 deliberately points at a source line, not the rendered page.
  assert.equal(resolveGithubLink(`${gh}/blob/abc123/docs/api-reference/core.md?plain=1#L262`, map), null)
})

async function render(src: string): Promise<string> {
  const md = await createMarkdownRenderer(process.cwd(), {
    config: (m) => githubLinksPlugin(m, map),
  })
  return md.render(src, { path: '/x.md', relativePath: 'x.md', cleanUrls: true })
}

test('rewrites links in local pages', async () => {
  const html = await render(`[Core](${gh}/blob/master/docs/api-reference/core.md)`)
  assert.match(html, /href="\/docs\/gardener\/api-reference\/core\/"/)
})

test('does not touch links in managed pages', async () => {
  const link = `${gh}/blob/master/docs/api-reference/core.md`
  const html = await render(`---\ngithub_repo: ${gh}\n---\n[Core](${link})`)
  assert.ok(html.includes(`href="${link}"`), html)
})
