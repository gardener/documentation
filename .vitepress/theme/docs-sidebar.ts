import { generateWeightSortedSidebar } from './utils/sidebar.ts'
import type { TaxonomySidebarItem } from './utils/sidebar.ts'
import { rewriteDocsPagePath } from './utils/docs-routes.ts'

const docsSidebarOptions = {
  documentRootPath: '/hugo/content',
  scanStartPath: 'docs',
  resolvePath: '/docs/',
  collapsed: true,
  useTitleFromFileHeading: true,
  useTitleFromFrontmatter: true,
  useFolderLinkFromIndexFile: true,
  useFolderTitleFromIndexFile: true,
}

function docPath(link?: string): string | undefined {
  return link?.replace(/\\/g, '/').replace(/^\/?docs\//, '').replace(/^\//, '')
}

function findSection(items: TaxonomySidebarItem[], section: string): TaxonomySidebarItem {
  const match = items.find(item => docPath(item.link)?.startsWith(`${section}/`))
  if (!match) throw new Error(`Missing documentation section in sidebar: ${section}`)
  return match
}

function findPath(items: TaxonomySidebarItem[], prefix: string): TaxonomySidebarItem | undefined {
  for (const item of items) {
    if (docPath(item.link)?.startsWith(prefix)) return item
    if (item.items) {
      const nested = findPath(item.items, prefix)
      if (nested) return nested
    }
  }
  return undefined
}

function requirePath(items: TaxonomySidebarItem[], prefix: string): TaxonomySidebarItem {
  const match = findPath(items, prefix)
  if (!match) throw new Error(`Missing documentation path in sidebar: ${prefix}`)
  return match
}

/**
 * Optional sidebar dependency: the page is nice to have, and its absence must
 * not break the build — but it is announced so a silently lost aggregation
 * target (e.g. a renamed upstream page) is visible in the build output.
 */
function optionalPath(
  items: TaxonomySidebarItem[],
  prefix: string,
  where: string,
): TaxonomySidebarItem | undefined {
  const match = findPath(items, prefix)
  if (!match) console.warn(`Optional documentation path missing, not linked in ${where}: ${prefix}`)
  return match
}

function findOptionalSection(
  items: TaxonomySidebarItem[],
  section: string,
): TaxonomySidebarItem | undefined {
  const match = items.find(item => docPath(item.link)?.startsWith(`${section}/`))
  if (!match) console.warn(`Optional documentation section missing from sidebar: ${section}`)
  return match
}

function relocateItem(item: TaxonomySidebarItem): TaxonomySidebarItem {
  const sourcePath = docPath(item.link)
  const markdownPath = sourcePath?.replace(/\/$/, '.md')
  const link = markdownPath
    ? rewriteDocsPagePath(`docs/${markdownPath}`).replace(/^docs\//, '')
    : undefined

  return {
    ...item,
    ...(link ? { link } : {}),
    ...(item.items ? { items: item.items.map(relocateItem) } : {}),
  }
}

function directGardenerArticles(items: TaxonomySidebarItem[]): TaxonomySidebarItem[] {
  return items.filter(item => {
    const relativePath = docPath(item.link)?.replace(/^gardener\//, '').replace(/\/$/, '')
    return Boolean(relativePath && !relativePath.includes('/') && relativePath !== 'index.md')
  })
}

export function generateEnhancedDocsSidebar(): Record<string, any> {
  const generated = generateWeightSortedSidebar(docsSidebarOptions)
  const docs = generated['/docs/'] as { base?: string; items?: TaxonomySidebarItem[] }
  if (!docs?.items) throw new Error('Generated documentation sidebar has no sections')

  const sourceItems = docs.items
  const gardener = findSection(sourceItems, 'gardener')
  const gardenerItems = gardener.items ?? []
  const guides = findSection(sourceItems, 'guides')
  const extensions = relocateItem(findSection(sourceItems, 'extensions'))
  const dashboard = findSection(sourceItems, 'dashboard')
  const gardenctl = findSection(sourceItems, 'gardenctl-v2')
  const faq = findSection(sourceItems, 'faq')
  const glossary = findOptionalSection(sourceItems, 'glossary')
  const resources = findOptionalSection(sourceItems, 'resources')
  const podrick = optionalPath(sourceItems, 'getting-started/podrick-and-the-infinite-garden', 'Use a Gardener Landscape')

  const gardenerTopic = (topic: string) =>
    relocateItem(requirePath(gardenerItems, `gardener/${topic}/`))

  const overview: TaxonomySidebarItem = {
    text: 'Documentation Home',
    link: 'index.md',
  }

  // The Get Started section leads with the end-user journey: use an existing
  // landscape to create a Shoot. Running and operating your own platform is
  // the "Operator Quickstart" journey for operators.
  const getStarted: TaxonomySidebarItem = {
    text: 'Get Started',
    link: 'getting-started/index.md',
    items: [
      relocateItem(requirePath(sourceItems, 'getting-started/introduction')),
      {
        text: 'Use a Gardener Landscape',
        link: 'getting-started/cloud/index.md',
        items: [
          relocateItem(requirePath(sourceItems, 'getting-started/project')),
          { text: 'Create a Shoot', link: 'getting-started/cloud/create-shoot/index.md' },
          { text: 'Get the kubeconfig', link: 'getting-started/cloud/get-kubeconfig/index.md' },
          { text: 'Shoot configuration options', link: 'getting-started/cloud/shoot-options/index.md' },
          ...(podrick ? [relocateItem(podrick)] : []),
        ],
        collapsed: false,
      },
      {
        text: 'Operator Quickstart',
        items: [
          {
            text: 'Install Gardener',
            link: 'getting-started/install/index.md',
            items: [
              { text: 'Install Gardener with the Operator', link: 'getting-started/install/operator/index.md' },
              { text: 'Deploy Gardener Locally', link: 'getting-started/local/setup/index.md' },
            ],
            collapsed: false,
          },
          {
            text: 'Set Up Your First Seed',
            link: 'getting-started/seed/index.md',
            items: [
              { text: 'A Seed on AWS', link: 'getting-started/seed/aws/index.md' },
              { text: 'A Seed on GCP', link: 'getting-started/seed/gcp/index.md' },
              { text: 'A Seed on OpenStack', link: 'getting-started/seed/openstack/index.md' },
              { text: 'A Seed on Azure', link: 'getting-started/seed/azure/index.md' },
            ],
            collapsed: false,
          },
          {
            text: 'Operate Your Garden',
            link: 'getting-started/garden/index.md',
            items: [
              relocateItem(gardenctl),
              { ...relocateItem(dashboard), text: 'Gardener Dashboard' },
            ],
            collapsed: false,
          },
          { text: 'Create Your First Shoot', link: 'getting-started/first-shoot/index.md' },
          { text: 'Manage Your Shoot', link: 'getting-started/manage/index.md' },
        ],
        collapsed: true,
      },
    ],
    collapsed: false,
  }

  const deployment = gardenerTopic('deployment')
  // The aggregated `docs/gardener/index.md` is the old Hugo documentation index.
  // It is not a landing page for the new navigation: keep the useful reference
  // articles, but do not make visitors start from the stale link list.
  const gardenerReferences: TaxonomySidebarItem = {
    text: 'Gardener Reference',
    items: directGardenerArticles(gardenerItems).map(relocateItem),
  }
  const deploy: TaxonomySidebarItem = {
    text: 'Operator Reference',
    link: 'deploy/index.md',
    items: [
      { ...deployment, text: 'Deployment & Configuration' },
      gardenerReferences,
    ],
    collapsed: true,
  }

  const capabilities: TaxonomySidebarItem = {
    text: 'Cluster Capabilities',
    link: 'capabilities/index.md',
    items: [
      relocateItem({ text: 'Shoot Lifecycle', link: 'getting-started/lifecycle.md' }),
      relocateItem(requirePath(sourceItems, 'getting-started/features/')),
      gardenerTopic('shoot'),
      gardenerTopic('shoot-operations'),
      gardenerTopic('project'),
      gardenerTopic('networking'),
      gardenerTopic('autoscaling'),
      gardenerTopic('security'),
      relocateItem(findSection(sourceItems, 'security-and-compliance')),
      relocateItem(requirePath(sourceItems, 'getting-started/observability/')),
      gardenerTopic('monitoring'),
    ],
    collapsed: true,
  }

  // Note: the local setup pages live under "Get Started" (Get Started Locally),
  // not here, so every page has a single home in the sidebar.
  const internals: TaxonomySidebarItem = {
    text: 'For Developers',
    link: 'internals/index.md',
    items: [
      gardenerTopic('concepts'),
      relocateItem(requirePath(sourceItems, 'getting-started/architecture')),
      relocateItem(requirePath(sourceItems, 'getting-started/ca-components')),
      gardenerTopic('api-reference'),
      gardenerTopic('extensions'),
      gardenerTopic('advanced'),
      relocateItem(findSection(sourceItems, 'other-components')),
    ],
    collapsed: true,
  }

  const guidesGroup: TaxonomySidebarItem = {
    text: 'Manage & Troubleshoot Clusters',
    link: 'guides/index.md',
    items: [
      // Quick answers and mistakes-to-avoid first.
      relocateItem(faq),
      relocateItem({ text: 'Common Pitfalls', link: 'getting-started/common-pitfalls.md' }),
      // Core day-2 operations, then advanced topics, then reference/optional.
      // (Dashboard and gardenctl live under Get Started -> Operator Quickstart
      // -> Operate Your Garden, so every page has a single home in the sidebar.)
      relocateItem(requirePath(guides.items, 'guides/administer-shoots/')),
      relocateItem(requirePath(guides.items, 'guides/client-tools/')),
      relocateItem(requirePath(guides.items, 'guides/networking/')),
      relocateItem(requirePath(guides.items, 'guides/monitoring-and-troubleshooting/')),
      relocateItem(requirePath(guides.items, 'guides/high-availability/')),
      relocateItem(requirePath(guides.items, 'guides/applications/')),
      ...(glossary ? [relocateItem(glossary)] : []),
      ...(resources ? [relocateItem(resources)] : []),
    ],
    collapsed: false,
  }

  const integrations: TaxonomySidebarItem = {
    text: 'Integrations',
    link: 'integrations/index.md',
    items: [
      {
        ...extensions,
        text: 'Extension Directory',
      },
    ],
    collapsed: true,
  }

  return {
    '/docs/': {
      ...docs,
      items: [overview, getStarted, guidesGroup, capabilities, integrations, deploy, internals],
    },
  }
}
