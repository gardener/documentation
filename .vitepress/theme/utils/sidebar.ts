import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { load } from 'js-yaml';
import { generateSidebar } from 'vitepress-sidebar';
import type { VitePressSidebarOptions } from 'vitepress-sidebar';
import { normalizeDocTitle } from './docs-titles.ts';

/**
 * Generates a sidebar with weight-based sorting and standard post-processing.
 * Shared pipeline for docs and community sidebars.
 */
export function generateWeightSortedSidebar(config: VitePressSidebarOptions): any {
  const sidebar = generateSidebar([config]);
  const base = config.scanStartPath || '';
  const resolvePath = config.resolvePath || '/';

  const sorted = sortByWeight(sidebar, base);
  const filtered = removeIndexEntries(sorted);
  const cleaned = removeEmptyItems(filtered);
  normalizeSidebarTitles(cleaned[resolvePath].items);
  addTrailingSlashToLinks(cleaned[resolvePath].items);
  return cleaned;
}

/**
 * MANAGED page files cannot be edited, so this keeps navigation consistent
 * without touching the upstream source.
 */
export function uncollapseGroup(sidebar: any, sectionKey: string, groupLink: string): any {
  const section = sidebar[sectionKey];
  if (!section?.items) return sidebar;

  let found = false;
  for (const item of section.items) {
    if (item.link === groupLink) {
      delete item.collapsed;
      found = true;
      break;
    }
  }

  if (!found) {
    console.warn(`[uncollapseGroup] No item found with link "${groupLink}" in section "${sectionKey}"`);
  }

  return sidebar;
}

export function normalizeSidebarTitles(items: any[]): void {
  for (const item of items) {
    if (item && typeof item.text === 'string') {
      item.text = normalizeDocTitle(item.text);
    }
    if (item && Array.isArray(item.items)) {
      normalizeSidebarTitles(item.items);
    }
  }
}

/**
 * Recursively removes section-root index.md entries from the sidebar
 */
export function removeIndexEntries(sidebar: any): any {
  if (Array.isArray(sidebar)) {
    return sidebar
      .map(item => removeIndexEntries(item))
      .filter(item => item !== null);
  }
  
  if (typeof sidebar !== 'object' || sidebar === null) {
    return sidebar;
  }
  
  // Create a copy of the object
  const filtered = { ...sidebar };
  
  // If this object has items, filter them
  if (filtered.items && Array.isArray(filtered.items)) {
    filtered.items = filtered.items
      .map((item: any) => {
        // Filter out bare section-root index entries. After the _index.md → index.md
        // rename, vitepress-sidebar folds index.md into the folder entry, so this
        // rarely matches — kept as a guard against stray root-level index links.
        // Match both index.md and _index.md, with or without the trailing slash
        // that is added for clean URLs.
        if (item.link && /(?:^|\/)_?index\/?$/.test(item.link)) {
          // Keep the group and its children when the index entry is a folder
          // link; only the link itself is redundant.
          if (item.items?.length) {
            const { link, ...group } = item
            return removeIndexEntries(group)
          }
          return null
        }
        // Recursively process remaining items
        return removeIndexEntries(item);
      })
      .filter((item: any) => item !== null);
  }
  
  // Process other properties recursively
  for (const [key, value] of Object.entries(filtered)) {
    if (key !== 'items' && typeof value === 'object') {
      filtered[key] = removeIndexEntries(value);
    }
  }
  
  return filtered;
}

/**
 * Recursively sorts sidebar entries by weight from frontmatter
 */
export function sortByWeight(sidebar: any, base): any {
  if (Array.isArray(sidebar)) {
    // Sort the array by weight and recursively process items
    return sidebar
      .map(item => sortByWeight(item, base))
      .sort((a, b) => {
        const weightA = getWeightForItem(a, base);
        const weightB = getWeightForItem(b, base);
        return weightA - weightB;
      });
  }
  
  if (typeof sidebar !== 'object' || sidebar === null) {
    return sidebar;
  }
  
  // Create a copy of the object
  const sorted = { ...sidebar };
  
  // If this object has items, sort them
  if (sorted.items && Array.isArray(sorted.items)) {
    sorted.items = sorted.items
      .map((item: any) => sortByWeight(item, base))
      .sort(compareItemsByWeight);
  }
  
  // Process other properties recursively
  for (const [key, value] of Object.entries(sorted)) {
    if (key !== 'items' && typeof value === 'object') {
      sorted[key] = sortByWeight(value, base);
    }
  }


  function compareItemsByWeight(a: any, b: any): number
  {
    const weightA = getWeightForItem(a, base);
    const weightB = getWeightForItem(b, base);
    return weightA - weightB;
  }
  
  return sorted;
}


/**
 * Gets the weight for a sidebar item from its frontmatter
 */
export function getWeightForItem(item: any, base): number {
  if (!item || typeof item !== 'object') {
    return Number.MAX_SAFE_INTEGER; // Put invalid items at the end
  }
  
  // Directory entries carry their own index.md link (useFolderLinkFromIndexFile),
  // so read the folder weight from the directory item's own link.
  if (item.items && Array.isArray(item.items) && item.link && typeof item.link === 'string') {
    const weight = getWeightFromFile(item.link, base) ?? getManifestWeight(item.link);
    if (weight !== null) {
      return weight;
    }
  }
  
  // If it's a leaf item with a link, get weight from that file
  if (item.link && typeof item.link === 'string') {
    const weight = getWeightFromFile(item.link, base) ?? getManifestWeight(item.link);
    if (weight !== null) {
      return weight;
    }
  }
  
  // Default weight if no weight found
  return Number.MAX_SAFE_INTEGER;
}

// ---------------------------------------------------------------------------
// Manifest weights
//
// The docforge manifests (.docforge/documentation/*.yaml) are the source of
// truth for section ordering: they declare frontmatter.weight for pages, and
// the nightly aggregation run writes those values into the page files. Until
// that run has happened, the page files carry no weight and weight sorting
// silently falls back to alphabetical order. To keep the navigation ordered
// from the very first commit, resolve the weights declared in the manifest as
// a fallback.

type ManifestNode = {
  dir?: string
  file?: string
  fileTree?: string
  manifest?: string
  frontmatter?: { weight?: unknown }
  structure?: ManifestNode[]
}

const manifestWeights = new Map<string, number>()
let manifestWeightsLoaded = false

function manifestWeightOf(node: ManifestNode): number | null {
  return typeof node.frontmatter?.weight === 'number' ? node.frontmatter.weight : null
}

function readManifestStructure(manifestPath: string): ManifestNode[] {
  if (!existsSync(manifestPath)) return []
  try {
    const doc = load(readFileSync(manifestPath, 'utf-8')) as { structure?: ManifestNode[] }
    return Array.isArray(doc?.structure) ? doc.structure : []
  } catch {
    return []
  }
}

function walkManifestNodes(
  nodes: ManifestNode[],
  baseDir: string,
  dirPath: string[],
  inheritedWeight: number | null,
): void {
  for (const node of nodes) {
    const weight = manifestWeightOf(node)
    if (node.manifest) {
      // Included manifests merge their structure into the current directory
      // (same semantics as docforge's mergeFolders).
      const includePath = node.manifest.startsWith('/')
        ? node.manifest
        : join(baseDir, node.manifest)
      walkManifestNodes(readManifestStructure(includePath), dirname(includePath), dirPath, inheritedWeight)
    } else if (node.dir) {
      walkManifestNodes(node.structure ?? [], baseDir, [...dirPath, node.dir], weight ?? inheritedWeight)
    } else if (node.file) {
      // Shorthand form: `file:` holds a URL and the output name is its basename.
      const fileName = node.file.split('/').pop() ?? node.file
      const entryName = fileName === '_index.md' ? 'index' : fileName.replace(/\.md$/, '')
      const declared = weight ?? inheritedWeight
      if (declared !== null) {
        manifestWeights.set([...dirPath, entryName].join('/'), declared)
      }
    }
    // fileTree: no per-file weight declarations
  }
}

export function getManifestWeight(link: string): number | null {
  if (!manifestWeightsLoaded) {
    manifestWeightsLoaded = true
    const docsManifestDir = join(process.cwd(), '.docforge', 'documentation')
    walkManifestNodes(
      readManifestStructure(join(docsManifestDir, 'documentation.yaml')),
      docsManifestDir,
      [],
      null,
    )
  }
  if (!link) return null
  // Tolerate the trailing-slash form (addTrailingSlashToLinks) as well as the
  // bare and `.md`/`/index.md` forms the manifest keys are built from.
  const normalized = link.replace(/^\//, '').replace(/\.md$/, '').replace(/\/+$/, '')
  return manifestWeights.get(normalized) ?? null
}

/**
 * Reads the weight from a file's frontmatter
 */
export function getWeightFromFile(link: string, base?: string): number | null {
  try {
    // Construct the file path
    let filePath: string;

    if (link === 'index') {
      // Section root index file
      filePath = join(process.cwd(), 'hugo', 'content', base, 'index.md');
    } else if (link.endsWith('/index.md')) {
      // Folder link as produced by useFolderLinkFromIndexFile (e.g. "dashboard/index.md")
      filePath = join(process.cwd(), 'hugo', 'content', base, link);
    } else if (link.endsWith('/')) {
      // Trailing-slash leaf link (as emitted after addTrailingSlashToLinks). The
      // page is either a folder with an index.md or a same-named leaf file; prefer
      // the folder index when both could match.
      const folderIndex = join(process.cwd(), 'hugo', 'content', base, `${link}index.md`);
      filePath = existsSync(folderIndex)
        ? folderIndex
        : join(process.cwd(), 'hugo', 'content', base, `${link.slice(0, -1)}.md`);
    } else if (link.endsWith('.md')) {
      // Already a file path (e.g. "glossary.md"); do not append another ".md".
      filePath = join(process.cwd(), 'hugo', 'content', base, link);
    } else {
      // Regular leaf files
      filePath = join(process.cwd(), 'hugo', 'content', base, `${link}.md`);
    }
    
    // Check if file exists
    if (!existsSync(filePath)) {
      return null;
    }
    
    // Read the file content
    const content = readFileSync(filePath, 'utf-8');
    
    // Extract frontmatter
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (!frontmatterMatch) {
      return null;
    }
    
    // Parse YAML frontmatter
    const frontmatter = load(frontmatterMatch[1]) as any;
    
    // Return the weight if it exists and is a number
    const weight = frontmatter?.weight;
    return typeof weight === 'number' ? weight : null;
    
  } catch (error) {
    console.warn(`Error reading weight from ${link}:`, error);
    return null;
  }
}

/**
 * Recursively removes all items fields from the sidebar object that are empty arrays
 */
export function removeEmptyItems(sidebar: any): any {
  if (Array.isArray(sidebar)) {
    return sidebar
      .map(item => removeEmptyItems(item))
      .filter(item => item !== null && item !== undefined);
  }

  if (sidebar && typeof sidebar === 'object') {
    // Create a copy of the object
    const cleaned = { ...sidebar };
    
    // If this object has items, process them
    if (cleaned.items && Array.isArray(cleaned.items)) {
      if (cleaned.items.length === 0) {
        // Remove empty items array
        delete cleaned.items;
      } else {
        // Recursively process items
        cleaned.items = removeEmptyItems(cleaned.items);
        
        // If after processing, items becomes empty, remove it
        if (cleaned.items.length === 0) {
          delete cleaned.items;
        }
      }
    }
    
    // Process other properties recursively
    for (const [key, value] of Object.entries(cleaned)) {
      if (key !== 'items' && typeof value === 'object' && value !== null) {
        cleaned[key] = removeEmptyItems(value);
      }
    }
    
    return cleaned;
  }

  return sidebar;
}

export function addTrailingSlashToLinks(sidebar: any) {
  if (Array.isArray(sidebar)) {
    for (const item of sidebar) {
      addTrailingSlashToLinks(item)
    }
  }

  const link = sidebar.link;

  if (link && link !== 'undefined' && !link.endsWith('/') && !link.endsWith('.md')) {
    sidebar.link += '/';
  }

  if (sidebar.items) {
    for (const item of sidebar.items) {
      addTrailingSlashToLinks(item)
    }
  }
}

/**
 * Check if a markdown file has meaningful body content (beyond frontmatter).
 */
export function hasMarkdownContent(filePath: string): boolean {
  try {
    const raw = readFileSync(filePath, 'utf-8')
    const stripped = raw
      // Strip frontmatter (--- ... ---)
      .replace(/^---[\s\S]*?---\s*/, '')
      // Strip HTML comments so a BANNER:* block (injected by part-banner.js into
      // otherwise-empty aggregator stubs) does not count as visible content.
      .replace(/<!--[\s\S]*?-->/g, '')
    // Check if remaining content has meaningful text
    return stripped.trim().length > 0
  } catch {
    return true // If we can't read, assume it has content
  }
}

export interface TaxonomySidebarItem {
  text?: string
  link?: string
  items?: TaxonomySidebarItem[]
  collapsed?: boolean
}

/**
 * Join base and link with exactly one slash between segments.
 * Preserves a leading slash only when the original path is absolute.
 */
function joinSidebarBaseAndLink(base: string, link: string): string {
  const keepLeadingSlash = base.startsWith('/') || (!base && link.startsWith('/'))
  const basePart = base.replace(/\/+$/, '').replace(/^\/+/, '')
  const linkPart = link.replace(/^\/+/, '')
  const joined = [basePart, linkPart].filter(Boolean).join('/')
  if (!joined) return keepLeadingSlash ? '/' : ''
  return keepLeadingSlash ? `/${joined}` : joined
}

/**
 * Normalize a path for comparison.
 * e.g. 'gardener/advanced/' -> 'gardener/advanced/index.md'
 */
export function normalizeSidebarPath(base: string, link: string): string {
  let p = joinSidebarBaseAndLink(base, link)
  if (p.endsWith('/')) p += 'index.md'
  else if (!p.endsWith('.md')) p += '/index.md'
  // Remove leading slash for comparison with relativePath
  return p.replace(/^\//, '')
}

/**
 * Recursively find sidebar children for a given page path.
 */
export function findSidebarChildren(
  items: TaxonomySidebarItem[],
  base: string,
  targetRelativePath: string
): Array<{ text: string; link: string }> | null {
  for (const item of items) {
    if (item.link) {
      const normalized = normalizeSidebarPath(base, item.link)
      if (normalized === targetRelativePath && item.items && item.items.length > 0) {
        return item.items
          .filter(child => child.text && child.link)
          .map(child => ({
            text: child.text!,
            link: joinSidebarBaseAndLink(base, child.link!),
          }))
      }
    }
    if (item.items) {
      const found = findSidebarChildren(item.items, base, targetRelativePath)
      if (found) return found
    }
  }
  return null
}

/**
 * Find taxonomy children for a page across all sidebar configs.
 */
export function getTaxonomyChildren(relativePath: string, allSidebars: Record<string, any>): Array<{ text: string; link: string }> | null {
  for (const [, section] of Object.entries(allSidebars)) {
    const sidebarSection = section as { base?: string; items?: TaxonomySidebarItem[] }
    if (!sidebarSection.items) continue
    const base = sidebarSection.base || ''

    // Check if this page IS the section root
    const sectionRootNormalized = normalizeSidebarPath(base, '').replace(/^\//, '')
    if (sectionRootNormalized === relativePath && sidebarSection.items.length > 0) {
      return sidebarSection.items
        .filter(item => item.text && item.link)
        .map(item => ({
          text: item.text!,
          link: joinSidebarBaseAndLink(base, item.link!),
        }))
    }

    // Search deeper in the tree
    const found = findSidebarChildren(sidebarSection.items, base, relativePath)
    if (found) return found
  }
  return null
}
