import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import type MarkdownIt from 'markdown-it'
import { buildUpstreamUrl } from '../../post-processing/lib/upstream-url.js'
import { toRoutePath } from './alias-redirects.ts'

// Keyed by "<repo>/<path-in-repo>" without the ref, so links to any branch,
// tag or commit resolve to the one page the website publishes for that file.
export type GithubLinkMap = Map<string, string>

const GITHUB_LINK = /^(https:\/\/github\.com\/[^/]+\/[^/]+)\/(blob|tree)\/([^?#]+)(#.*)?$/i

function repoKey(repo: string): string {
  // GitHub owner and repo names are case-insensitive.
  return repo.replace(/\/+$/, '').toLowerCase()
}

// Built synchronously because VitePress calls markdown.config without awaiting it.
export function buildGithubLinkMap(srcDir: string): GithubLinkMap {
  const map: GithubLinkMap = new Map()
  const files = fs.readdirSync(srcDir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.split(path.sep).join('/'))
    .sort()

  for (const rel of files) {
    const abs = path.join(srcDir, rel)
    try {
      const { data } = matter(fs.readFileSync(abs, 'utf8'))
      if (typeof data.github_repo !== 'string' || !data.github_subdir) continue

      const repo = repoKey(data.github_repo)
      const branch = data.params?.github_branch || 'master'
      const upstream = buildUpstreamUrl(data, rel)
      const filePath = upstream.slice(upstream.indexOf(`/blob/${branch}/`) + `/blob/${branch}/`.length)
      const route = toRoutePath(rel)

      // First file wins when one upstream file is aggregated twice.
      if (!map.has(`${repo}/${filePath}`)) map.set(`${repo}/${filePath}`, route)
      // Section index pages also answer tree links to their upstream directory.
      if (route.endsWith('/') && /^_?index\.md$/i.test(path.posix.basename(rel))) {
        const dir = path.posix.dirname(filePath)
        if (!map.has(`${repo}/${dir}`)) map.set(`${repo}/${dir}`, route)
      }
    } catch (err) {
      console.error(`[github-links] buildGithubLinkMap: skipping ${abs}: ${(err as Error).message}`)
    }
  }
  return map
}

export function resolveGithubLink(href: string, map: GithubLinkMap): string | null {
  // Query strings (e.g. ?plain=1) mean the author wants the GitHub source view.
  const match = GITHUB_LINK.exec(href)
  if (!match) return null
  const [, repo, , refAndPath, hash = ''] = match
  const segments = refAndPath.replace(/\/+$/, '').split('/')

  // The ref may itself contain slashes (release/v1.100), so try every split.
  for (let i = 1; i < segments.length; i++) {
    const route = map.get(`${repoKey(repo)}/${segments.slice(i).join('/')}`)
    if (route) return route + hash
  }
  return null
}

// Restores what Docforge did before local files stopped being aggregated
// (PR #1025): contributors link upstream content by its GitHub URL and the site
// serves the website page. Managed pages are left alone: Docforge already
// resolved their links, and the GitHub links left there target files Docforge
// did not aggregate.
export function githubLinksPlugin(md: MarkdownIt, map: GithubLinkMap): void {
  md.core.ruler.after('inline', 'github-links', (state) => {
    if (typeof state.env?.frontmatter?.github_repo === 'string') return
    for (const block of state.tokens) {
      for (const token of block.children ?? []) {
        if (token.type !== 'link_open') continue
        const href = token.attrGet('href')
        const route = href && resolveGithubLink(href, map)
        if (route) token.attrSet('href', route)
      }
    }
  })
}
