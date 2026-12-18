import { defineConfig, type SiteConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { fileURLToPath, URL, pathToFileURL } from 'node:url'
import blogSidebar from './theme/blog-sidebar.ts'
import {communitySidebar} from "./theme/community-sidebar.ts";
import { contributeSidebar } from "./theme/contribute-sidebar.ts";
import path from 'path'
import fs from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { generateEnhancedDocsSidebar } from './theme/docs-sidebar.ts';
import { rewriteDocsPagePath } from './theme/utils/docs-routes.ts';
import { hasMarkdownContent, getTaxonomyChildren } from './theme/utils/sidebar.ts';
import { generateAliasRedirects, createAliasRedirectDevPlugin } from './plugins/alias-redirects';
import { createRobotsTxt } from './plugins/robots.ts';
import { prevNextDefaults } from './theme/utils/prev-next-defaults.ts';
import { normalizeDocTitle } from './theme/utils/docs-titles.ts';
import { canonicalUrl } from './theme/utils/docs-canonical.ts';

const siteBase = process.env.VITE_PUBLIC_BASE_PATH || ''
const siteSrcDir = 'hugo/content'
const sitemapHostname = process.env.DOCS_SITEMAP_HOSTNAME || 'https://gardener.cloud'

function isManagedSource(file: string): boolean {
  try {
    return /<!--\s*BANNER:MANAGED\s*-->/.test(readFileSync(file, 'utf8'))
  } catch {
    return false
  }
}

// VitePress reads `lastUpdated` from `git log -1 -- <file>`. A shallow clone
// (Cloudflare Workers Builds and many CI checkouts) has no per-file history, so
// every page resolves to the tip commit and the site would claim the same,
// misleading build date everywhere. Hide the date instead.
function hasUsableGitHistory(): boolean {
  try {
    return execSync('git rev-parse --is-shallow-repository', {
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim() !== 'true'
  } catch {
    return true
  }
}

// Pre-compute sidebar data at module level (runs once at build start)
const allSidebars = {
  '/blog/': blogSidebar()['/blog/'],
  '/community/': communitySidebar()['/community/'],
  '/contribute/': contributeSidebar()['/contribute/'],
  ...generateEnhancedDocsSidebar(),
};

export default withMermaid(defineConfig({
  base: siteBase,
  srcDir: siteSrcDir,
  cleanUrls: true,
  transformPageData(pageData) {
    // Normalize acronym casing in generated browser titles so they match the
    // sidebar labels for MANAGED pages whose source frontmatter uses "Vpc",
    // "Gcp", "Api", and similar.
    if (typeof pageData.title === 'string' && pageData.title) {
      pageData.title = normalizeDocTitle(pageData.title)
    }
    if (pageData.frontmatter && typeof pageData.frontmatter.title === 'string') {
      pageData.frontmatter.title = normalizeDocTitle(pageData.frontmatter.title)
    }
    if (
      pageData.relativePath.startsWith('blog/') &&
      pageData.frontmatter &&
      pageData.frontmatter.outline === undefined
    ) {
      pageData.frontmatter.outline = false
    }

    // VitePress defaults prev/next to the sidebar neighbours. Docs opt out
    // (replaces the `prev/next: false` frontmatter the old post-processing
    // wrote into every file; explicit values still win via ??=).
    // Blog posts opt in: they read as a chronological series, so new articles
    // get prev/next links without any frontmatter. Blog index pages (landing,
    // year, month) carry their own listing and stay out of the series.
    // Classify on filePath (the source path): rewrites turns post paths into
    // `<post>/index.md`, so relativePath would misclassify every post as an
    // index page.
    const prevNext = prevNextDefaults(pageData.filePath)
    pageData.frontmatter.prev ??= prevNext
    pageData.frontmatter.next ??= prevNext

    // Page head data is what VitePress keeps in sync during client-side
    // navigation. A canonical emitted by transformHead would stay on the first
    // page a reader loads.
    pageData.frontmatter.head = [
      ...(pageData.frontmatter.head ?? []),
      ['link', { rel: 'canonical', href: canonicalUrl(pageData.relativePath, siteBase, sitemapHostname) }],
    ]

    // Aggregated pages say "Last synchronized". The MANAGED banner is the
    // source of truth, which also covers empty aggregator indexes that have no
    // github_repo or auto_generated key.
    pageData.frontmatter.aggregated = isManagedSource(path.join(siteSrcDir, pageData.filePath))

    // Only process index pages
    if (!pageData.relativePath.endsWith('index.md')) return

    // Build the absolute file path
    // filePath is relative to srcDir (hugo/content); resolve it so the file
    // read works. Without this, readFileSync fails, hasMarkdownContent returns
    // true via its catch, and empty aggregator indexes never get a child list.
    if (hasMarkdownContent(path.join(siteSrcDir, pageData.filePath))) return

    // Look up sidebar children for this path
    const children = getTaxonomyChildren(pageData.relativePath, allSidebars)
    if (children && children.length > 0) {
      pageData.frontmatter.taxonomyChildren = children
    }
  },
  async buildEnd(siteConfig: SiteConfig) {
    await generateAliasRedirects(siteConfig)
    // Cloudflare injects a content-signals prologue when no robots.txt exists,
    // which leaves crawlers without a Sitemap directive. Ship a real file.
    await fs.writeFile(
      path.join(siteConfig.outDir, 'robots.txt'),
      createRobotsTxt(sitemapHostname, process.env.DOCS_NOINDEX === 'true'),
      'utf8',
    )
  },
  sitemap: {
    // The production deployment targets the official domain. Staging builds
    // (Netlify preview/branch deploys, Cloudflare Workers previews) set
    // DOCS_SITEMAP_HOSTNAME to their own URL so their sitemap.xml does not
    // advertise URLs that are not served there.
    hostname: sitemapHostname,
    transformItems(items) {
      // The aggregated legacy documentation index is archived: it is no longer
      // part of the navigation and its old URL redirects to /docs/.
      return items.filter(item => item.url !== 'docs/deploy/gardener-reference/')
    },
  },
  // VitePress 1.6: transformHead receives a context object and its return
  // value is merged over the existing head tags.
  transformHead() {
    // Staging deployments duplicate the official site's content under
    // different URLs; keep search engines off them. Production builds
    // (default, no env var) stay indexable.
    if (process.env.DOCS_NOINDEX === 'true') {
      return [['meta', { name: 'robots', content: 'noindex, nofollow' }]]
    }
    return undefined
  },
  rewrites(id) {
    return rewriteDocsPagePath(id)
  },
  lastUpdated: process.env.VITEPRESS_DISABLE_LAST_UPDATED !== 'true' && hasUsableGitHistory(),
  ignoreDeadLinks: true, //ToDo enable
  title: "Gardener",
  description: "A Managed Kubernetes Service Done Right",
  head: getHeadConfig() as any,
  themeConfig: getThemeConfig() as any,
  vite: getViteConfig(siteBase, siteSrcDir),
  markdown: {
    languages: ['go'],
    languageAlias: {
      golang: 'go',
      code: 'shell',
      term: 'shell',
      b: 'shell',
      terminaloutput: 'shell',
      conf: 'shell'
    },
    /* Disable interpolation of inline code by Vue. Based on: https://github.com/vuejs/vitepress/discussions/3724#discussioncomment-8963669 */
    config(md: any) {
      const defaultCodeInline = md.renderer.rules.code_inline!
      md.renderer.rules.code_inline = (tokens: any, idx: any, options: any, env: any, self: any) => {
        tokens[idx].attrSet('v-pre', '')
        return defaultCodeInline(tokens, idx, options, env, self)
      }
    },
  },
  mermaid: {
    securityLevel: 'strict',
  },
}
))
function getNavConfig () {
  return [
    {
      text: 'Adopters',
      link: '/adopter/',
      activeMatch: 'adopter',
    },
    {
      text: 'Documentation',
      activeMatch: 'docs',
      link: '/docs/',
    },
    {
      text: 'Blog',
      link: '/blog/',
      activeMatch: 'blog',
    },
    {
      text: 'Community',
      link: '/community/',
      activeMatch: 'community',
    },
    {
      text: 'Contribute',
      link: '/contribute/',
      activeMatch: 'contribute',
    },
  ]
}
function getSearchConfig() {
  return {
      provider: 'local',
      detailedView: true,
      options: {
        detailedView: true,
        miniSearch: {
          // Custom implementation of VitePress's splitPageIntoSections (vitepress@1.6.3, chunk-Zsoi3j4v.js:40590).
          // The original headingContentRegex matches the first <a href="#..."> in a heading, which
          // may be an inline content link rather than the permalink anchor, causing duplicate MiniSearch IDs.
          // We target only the header-anchor permalink instead.
          _splitIntoSections(_file: string, html: string) {
            const headingRegex = /<h(\d*).*?>(.*?<a.*? href="#.*?".*?>.*?<\/a>)<\/h\1>/gi;
            // Changed from original: matches only <a class="header-anchor"> to avoid picking up inline content links
            const headingContentRegex = /(.*?)<a[^>]*class="header-anchor"[^>]*href="#([^"]*)"[^>]*>/i;
            return (function* () {
              const result = html.split(headingRegex);
              result.shift();
              let parentTitles: string[] = [];
              for (let i = 0; i < result.length; i += 3) {
                const level = parseInt(result[i]) - 1;
                const heading = result[i + 1];
                const headingResult = headingContentRegex.exec(heading);
                const title = (headingResult?.[1] ?? '').replace(/<[^>]*>/g, '').trim();
                const anchor = headingResult?.[2] ?? '';
                const content = result[i + 2];
                if (!title || !content) continue;
                let titles = parentTitles.slice(0, level);
                titles[level] = title;
                titles = titles.filter(Boolean);
                yield { anchor, titles, text: content.replace(/<[^>]*>/g, '') };
                if (level === 0) {
                  parentTitles = [title];
                } else {
                  parentTitles[level] = title;
                }
              }
            })();
          },
          /**
           * @type {Pick<import('minisearch').Options, 'extractField' | 'tokenize' | 'processTerm'>}
           */
          options: {
            // Configure how fields are extracted from documents
            extractField: (document, fieldName) => {
              // Extract frontmatter metadata for search
              if (fieldName === 'categories' && document.frontmatter?.categories) {
                return Array.isArray(document.frontmatter.categories)
                    ? document.frontmatter.categories.join(' ')
                    : document.frontmatter.categories;
              }
              if (fieldName === 'tags' && document.frontmatter?.tags) {
                return Array.isArray(document.frontmatter.tags)
                    ? document.frontmatter.tags.join(' ')
                    : document.frontmatter.tags;
              }
              if (fieldName === 'description' && document.frontmatter?.description) {
                return document.frontmatter.description;
              }
              if (fieldName === 'page_synonyms' && document.frontmatter?.page_synonyms) {
                return Array.isArray(document.frontmatter.page_synonyms)
                    ? document.frontmatter.page_synonyms.join(' ')
                    : document.frontmatter.page_synonyms;
              }
              // Extract default fields
              return document[fieldName];
            },
            // Custom tokenizer to handle special characters in technical docs
            tokenize: (text) => text.toLowerCase().split(/[\s\-_/]+/),
            // Filter stopwords and normalize terms
            processTerm: (term) => {
              const normalized = term.toLowerCase();
              // Stopwords inlined here because this function is serialized into the build worker
              // and cannot reference variables from the outer module scope.
              const stopwords = new Set([
                // Articles & determiners
                'a', 'an', 'the',
                // Conjunctions & prepositions
                'and', 'or', 'but', 'nor',
                'in', 'on', 'at', 'to', 'for', 'of', 'from', 'with', 'by', 'as', 'into',
                // Auxiliary & modal verbs
                'is', 'are', 'was', 'were', 'be', 'been', 'being',
                'have', 'has', 'had',
                'do', 'does', 'did',
                'will', 'would', 'could', 'should', 'may', 'might', 'shall',
                // Pronouns
                'i', 'we', 'you', 'he', 'she', 'it', 'they',
                'this', 'that', 'these', 'those',
                // Common filler
                'not', 'no', 'only', 'just', 'also', 'both',
                'than', 'then', 'too', 'very', 'such',
              ]);
              return stopwords.has(normalized) ? null : normalized;
            }
          },
          /**
           * @type {import('minisearch').SearchOptions}
           */
          searchOptions: {
            // Fuzzy search with prefix matching for better results
            fuzzy: 0.2,
            prefix: true,
            // Boosting: Give more weight to title, less to tags/categories
            boost: {
              title: 5,        // Most important
              text: 3,         // Body content
              headings: 4,     // Section headings
              tags: 2,         // Tags metadata
              categories: 2,   // Categories metadata
              description: 4,  // Description field
              page_synonyms: 3 // Synonyms/alternate terms
            },
            // Fields to search in
            fields: ['title', 'text', 'headings', 'tags', 'categories', 'description', 'page_synonyms']
          }
        }
      }
    }
}

function getThemeConfig() {
  return {
    isNetlify: process.env.NETLIFY === 'true',
    logo: {
      light: '/gardener-logo.svg',
      dark: '/gardener-logo.svg',
    },
    nav: getNavConfig(),
    sidebar: allSidebars,
    pageActions: {
      siteHostname: 'https://gardener.cloud',
      links: [
        {
          text: 'Edit this page',
          icon: 'vpi-square-pen',
          url: ({filePath, frontmatter}: {filePath: string, frontmatter: Record<string, any>}) => {
            // Empty aggregator pages opt out explicitly (see part-index.js).
            if (frontmatter['editLink'] === false) return undefined
            // Managed content points at its upstream source repo. This must stay
            // byte-for-byte identical to buildUpstreamUrl() in
            // post-processing/lib/upstream-url.js (the injected banner uses that).
            // It cannot import it: VitePress serializes this function and re-evals
            // it without module scope, so it must be self-contained. The shared
            // test in upstream-url.test.js guards against the two drifting apart.
            if (frontmatter['github_repo'] && frontmatter['github_subdir']) {
              const to = frontmatter['path_base_for_github_subdir']?.to
              const fileName = to || filePath.split('/').pop()
              const branch = frontmatter['params']?.github_branch || 'master'
              return [frontmatter['github_repo'], 'blob', branch, frontmatter['github_subdir'], fileName]
                .map((s) => String(s).replace(/^\/+|\/+$/g, ''))
                .join('/')
            }
            // Local content lives in gardener/documentation under hugo/content.
            // filePath is relative to srcDir (hugo/content), e.g. "blog/2026/07/x.md".
            return `https://github.com/gardener/documentation/tree/master/hugo/content/${filePath}`
          },
        },
        {
          text: 'Report an issue',
          icon: 'vpi-report-issue',
          url: ({pageTitle, pageUrl}: {pageTitle: string, pageUrl: string}) => {
            const title = encodeURIComponent(pageTitle)
            const body = encodeURIComponent(`**Description:**\n<!-- Please describe the issue. -->\n\n**Screenshots:**\n<!-- Add screenshots if possible. -->\n\n**URL:** ${pageUrl}\n\n`)
            return `https://github.com/gardener/documentation/issues/new?title=${title}&body=${body}`
          },
        },
      ],
    },
    outline: {
      label: 'Page Content'
    },
    socialLinks: [
      {
        icon: {
            svg: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="250" viewBox="0 0 256 250"><path fill="--vp-c-text-1" d="M128.001 0C57.317 0 0 57.307 0 128.001c0 56.554 36.676 104.535 87.535 121.46c6.397 1.185 8.746-2.777 8.746-6.158c0-3.052-.12-13.135-.174-23.83c-35.61 7.742-43.124-15.103-43.124-15.103c-5.823-14.795-14.213-18.73-14.213-18.73c-11.613-7.944.876-7.78.876-7.78c12.853.902 19.621 13.19 19.621 13.19c11.417 19.568 29.945 13.911 37.249 10.64c1.149-8.272 4.466-13.92 8.127-17.116c-28.431-3.236-58.318-14.212-58.318-63.258c0-13.975 5-25.394 13.188-34.358c-1.329-3.224-5.71-16.242 1.24-33.874c0 0 10.749-3.44 35.21 13.121c10.21-2.836 21.16-4.258 32.038-4.307c10.878.049 21.837 1.47 32.066 4.307c24.431-16.56 35.165-13.12 35.165-13.12c6.967 17.63 2.584 30.65 1.255 33.873c8.207 8.964 13.173 20.383 13.173 34.358c0 49.163-29.944 59.988-58.447 63.157c4.591 3.972 8.682 11.762 8.682 23.704c0 17.126-.148 30.91-.148 35.126c0 3.407 2.304 7.398 8.792 6.14C219.37 232.5 256 184.537 256 128.002C256 57.307 198.691 0 128.001 0m-80.06 182.34c-.282.636-1.283.827-2.194.39c-.929-.417-1.45-1.284-1.15-1.922c.276-.655 1.279-.838 2.205-.399c.93.418 1.46 1.293 1.139 1.931m6.296 5.618c-.61.566-1.804.303-2.614-.591c-.837-.892-.994-2.086-.375-2.66c.63-.566 1.787-.301 2.626.591c.838.903 1 2.088.363 2.66m4.32 7.188c-.785.545-2.067.034-2.86-1.104c-.784-1.138-.784-2.503.017-3.05c.795-.547 2.058-.055 2.861 1.075c.782 1.157.782 2.522-.019 3.08m7.304 8.325c-.701.774-2.196.566-3.29-.49c-1.119-1.032-1.43-2.496-.726-3.27c.71-.776 2.213-.558 3.315.49c1.11 1.03 1.45 2.505.701 3.27m9.442 2.81c-.31 1.003-1.75 1.459-3.199 1.033c-1.448-.439-2.395-1.613-2.103-2.626c.301-1.01 1.747-1.484 3.207-1.028c1.446.436 2.396 1.602 2.095 2.622m10.744 1.193c.036 1.055-1.193 1.93-2.715 1.95c-1.53.034-2.769-.82-2.786-1.86c0-1.065 1.202-1.932 2.733-1.958c1.522-.03 2.768.818 2.768 1.868m10.555-.405c.182 1.03-.875 2.088-2.387 2.37c-1.485.271-2.861-.365-3.05-1.386c-.184-1.056.893-2.114 2.376-2.387c1.514-.263 2.868.356 3.061 1.403"/></svg>'
        },
        link: 'https://github.com/gardener'
      }, 
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path fill="--vp-c-text-1" d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.803-7.584l-6.64 7.584H.47l8.6-9.83L0 1.153h7.594l5.243 6.932zM17.61 20.644h2.039L6.486 3.24H4.298z"/></svg>'
        },
        link: 'https://x.com/GardenerProject'
      },
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><path fill="#e01e5a" d="M53.841 161.32c0 14.832-11.987 26.82-26.819 26.82S.203 176.152.203 161.32c0-14.831 11.987-26.818 26.82-26.818H53.84zm13.41 0c0-14.831 11.987-26.818 26.819-26.818s26.819 11.987 26.819 26.819v67.047c0 14.832-11.987 26.82-26.82 26.82c-14.83 0-26.818-11.988-26.818-26.82z"/><path fill="#36c5f0" d="M94.07 53.638c-14.832 0-26.82-11.987-26.82-26.819S79.239 0 94.07 0s26.819 11.987 26.819 26.819v26.82zm0 13.613c14.832 0 26.819 11.987 26.819 26.819s-11.987 26.819-26.82 26.819H26.82C11.987 120.889 0 108.902 0 94.069c0-14.83 11.987-26.818 26.819-26.818z"/><path fill="#2eb67d" d="M201.55 94.07c0-14.832 11.987-26.82 26.818-26.82s26.82 11.988 26.82 26.82s-11.988 26.819-26.82 26.819H201.55zm-13.41 0c0 14.832-11.988 26.819-26.82 26.819c-14.831 0-26.818-11.987-26.818-26.82V26.82C134.502 11.987 146.489 0 161.32 0s26.819 11.987 26.819 26.819z"/><path fill="#ecb22e" d="M161.32 201.55c14.832 0 26.82 11.987 26.82 26.818s-11.988 26.82-26.82 26.82c-14.831 0-26.818-11.988-26.818-26.82V201.55zm0-13.41c-14.831 0-26.818-11.988-26.818-26.82c0-14.831 11.987-26.818 26.819-26.818h67.25c14.832 0 26.82 11.987 26.82 26.819s-11.988 26.819-26.82 26.819z"/></svg>'
        },
        link: 'https://join.slack.com/t/gardener-cloud/shared_invite/zt-33c9daems-3oOorhnqOSnldZPWqGmIBw'
      },
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="180" viewBox="0 0 256 180"><path fill="#f00" d="M250.346 28.075A32.18 32.18 0 0 0 227.69 5.418C207.824 0 127.87 0 127.87 0S47.912.164 28.046 5.582A32.18 32.18 0 0 0 5.39 28.24c-6.009 35.298-8.34 89.084.165 122.97a32.18 32.18 0 0 0 22.656 22.657c19.866 5.418 99.822 5.418 99.822 5.418s79.955 0 99.82-5.418a32.18 32.18 0 0 0 22.657-22.657c6.338-35.348 8.291-89.1-.164-123.134"/><path fill="#fff" d="m102.421 128.06l66.328-38.418l-66.328-38.418z"/></svg>'
        },
        link: 'https://www.youtube.com/@GardenerProject'
      }
    ],
    search: getSearchConfig(),
  }
}

function getViteConfig(basePath: string, srcDir: string) {
  return {
    plugins: [
      createAliasRedirectDevPlugin(srcDir, basePath),
    ],
    build:{
      chunkSizeWarningLimit: 10000,
    },
    optimizeDeps: {
      include: ['dayjs'],
    },
    resolve: {
      alias: [
        {
          find: '@data',
          replacement: path.resolve(path.dirname(fileURLToPath(import.meta.url)), './data')
        },
        {
          find: '@components',
          replacement: path.resolve(path.dirname(fileURLToPath(import.meta.url)), './theme/components')
        },
        {
          find: /^.*\/VPFeature\.vue$/,
          replacement: fileURLToPath(
              new URL('./theme/components/VPFeature.vue', import.meta.url)
          )
        },
        {
          find: /^.*\/VPFeatures\.vue$/,
          replacement: fileURLToPath(
              new URL('./theme/components/VPFeatures.vue', import.meta.url)
          )
        },
        {
          find: /^.*\/VPTeamMembersItem\.vue$/,
          replacement: fileURLToPath(
              new URL('./theme/components/VPTeamMembersItem.vue', import.meta.url)
          )
        },
        {
          find: /^.*\/VPSidebarItem\.vue$/,
          replacement: fileURLToPath(
              new URL('./theme/components/VPSidebarItem.vue', import.meta.url)
          )
        },
        // Relabel VitePress's "Last updated" for aggregated content and render
        // the optional `validatedAgainst` frontmatter field (see the component).
        {
          find: /^.*\/VPDocFooterLastUpdated\.vue$/,
          replacement: fileURLToPath(
              new URL('./theme/components/VPDocFooterLastUpdated.vue', import.meta.url)
          )
        },
      ]
    }
  }
}

function getHeadConfig(){
  return [
    /* Start: https://realfavicongenerator.net/ */
    ['link', { rel: 'icon', type: 'image/png', href: '/favicon-96x96.png', sizes: '96x96' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'shortcut icon', href: '/favicon.ico' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    /* End: https://realfavicongenerator.net */
    ['meta', {name: 'theme-color', content: '#009f76'}],
    ['meta', {property: 'og:type', content: 'website'}],
    ['meta', {property: 'og:site_name', content: 'Gardener'}],
    [
      'meta',
      {
        property: 'og:image',
        content: 'https://raw.githubusercontent.com/gardener/documentation/refs/heads/master/hugo/content/public/og-gardener.webp'
      }
    ],
    ['meta', {name: 'google-site-verification', content: 'JwltP8q9mH8tQgG09y5YR7nlFbb4RQaWvEcKdgwUQd4'}],
    ['meta', {property: 'og:url', content: 'https://gardener.cloud/'}],
    [
      'script',
      {
        async: 'true',
        src: 'https://widget.kapa.ai/kapa-widget.bundle.js',
        'data-website-id': '3dac305b-ea27-43c5-8421-dc61f4fefa23',
        'data-project-name': 'Gardener',
        'data-project-color': '#009f76',
        'data-modal-header-bg-color': '#009f76',
        'data-modal-title-color': '#FFFFFF',
        'data-project-logo': 'https://gardener.cloud/gardener-logo-white.svg',
        'data-consent-required': 'true',
        'data-consent-screen-disclaimer': 'This AI assistant uses your questions to provide answers based on Gardener documentation. Your questions and interactions may be anonymously collected and analyzed to improve the search functionality and overall user experience. We don\'t collect any personally identifiable information. By clicking "Accept", you consent to using this AI-powered feature and the collection of your data. AI-generated responses may contain inaccuracies - please verify important information with the official documentation.',
        'data-consent-screen-accept-button-text': 'I agree, let\'s chat!',
        'data-consent-screen-reject-button-text': 'No, not interested',
        // Keep the floating launcher compact so it does not cover content on
        // narrower viewports (the default is a 4.5rem x 5rem tile). The widget
        // reads width/height/position from data-button-*, while image and
        // animation settings use the data-launcher-button-* prefix.
        'data-button-width': '56px',
        'data-button-height': '56px',
        'data-button-border-radius': '50%',
        'data-button-position-right': '16px',
        'data-button-position-bottom': '16px',
        'data-launcher-button-image-width': '24',
        'data-launcher-button-image-height': '24',
        'data-launcher-button-animation-enabled': 'false',
        'data-modal-example-questions': "How do I access my shoot cluster after it's created?,What happens during the daily maintenance window?,How do I configure worker nodes for my cluster?"
      }
    ]
  ]
}

