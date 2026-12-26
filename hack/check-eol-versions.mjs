#!/usr/bin/env node
/**
 * Checks that Kubernetes versions referenced in the getting-started
 * documentation are not past their end-of-life date.
 *
 * Release data comes from https://kubernetes.io/releases/, which lists the
 * three currently supported minor releases and an end-of-life table for the
 * rest. If the page cannot be fetched or parsed, the check warns and passes —
 * a documentation PR must not fail on external-site outages.
 *
 * Usage: node hack/check-eol-versions.mjs
 * Exit codes: 0 = no EOL versions (or check skipped), 1 = EOL version found.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const RELEASES_URL = 'https://kubernetes.io/releases/'
const DOCS_DIR = join(dirname(fileURLToPath(import.meta.url)), '../hugo/content/docs/getting-started')

/**
 * Extracts the currently supported minor versions from the release page.
 * The page states: "The Kubernetes project maintains release branches for
 * the most recent three minor releases (1.37, 1.36, 1.35)."
 * @param {string} html
 * @returns {string[]} e.g. ['1.37', '1.36', '1.35']
 */
export function parseSupportedMinors(html) {
  const m = html.match(/\((1\.\d{1,2}(?:,\s*1\.\d{1,2}){2})\)/)
  return m ? m[1].split(',').map((s) => s.trim()) : []
}

/**
 * Extracts {minor: eolDate} pairs from the end-of-life table.
 * Row markup: <tr><td><a href=/releases/1.34/>1.34</a></td><td>1.34.13</td>
 * <td><time title="...">2026-10-27</time></td>...
 * @param {string} html
 * @returns {Object<string, string>} e.g. { '1.34': '2026-10-27' }
 */
export function parseEolDates(html) {
  const start = html.indexOf('release-eol-versions')
  if (start === -1) return {}
  const table = html.slice(start, html.indexOf('</table>', start))
  const eol = {}
  const re = /(1\.\d{1,2})<\/a><\/td><td>1\.\d{1,2}\.\d+<\/td><td><time[^>]*>\s*(\d{4}-\d{2}-\d{2})/g
  for (const m of table.matchAll(re)) eol[m[1]] = m[2]
  return eol
}

/**
 * Classifies a minor version against the release data.
 * @param {string} minor e.g. '1.37'
 * @param {string[]} supportedMinors
 * @param {Object<string, string>} eolDates
 * @param {string} [today] ISO date, defaults to now
 * @returns {'supported' | 'eol' | 'unknown'}
 */
export function classify(minor, supportedMinors, eolDates, today = new Date().toISOString().slice(0, 10)) {
  if (supportedMinors.includes(minor)) return 'supported'
  const eolDate = eolDates[minor]
  if (eolDate) return eolDate < today ? 'eol' : 'supported'
  return 'unknown'
}

/**
 * Finds all x.y.z version references in the given markdown files.
 * @param {Map<string, string>} files path -> content
 * @returns {Array<{file: string, line: number, version: string, minor: string}>}
 */
export function scanVersions(files) {
  const found = []
  for (const [file, content] of files) {
    const lines = content.split('\n')
    lines.forEach((line, i) => {
      for (const m of line.matchAll(/\b1\.(\d{1,2})\.(\d+)\b/g)) {
        found.push({ file, line: i + 1, version: m[0], minor: `1.${m[1]}` })
      }
    })
  }
  return found
}

function collectMarkdownFiles(dir) {
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...collectMarkdownFiles(full))
    else if (entry.endsWith('.md')) out.push(full)
  }
  return out
}

async function main() {
  let html
  try {
    const res = await fetch(RELEASES_URL, { signal: AbortSignal.timeout(30000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    html = await res.text()
  } catch (err) {
    console.warn(`WARN: could not fetch ${RELEASES_URL} (${err.message}) — skipping EOL check`)
    process.exit(0)
  }

  const supported = parseSupportedMinors(html)
  const eol = parseEolDates(html)
  if (supported.length === 0 && Object.keys(eol).length === 0) {
    console.warn('WARN: could not parse release data from kubernetes.io — skipping EOL check')
    process.exit(0)
  }

  const files = new Map(
    collectMarkdownFiles(DOCS_DIR).map((f) => [f.slice(DOCS_DIR.length + 1), readFileSync(f, 'utf8')]),
  )
  const versions = scanVersions(files)
  if (versions.length === 0) {
    console.log('No Kubernetes version references found in getting-started docs.')
    process.exit(0)
  }

  const problems = []
  const unknown = []
  for (const v of versions) {
    const status = classify(v.minor, supported, eol)
    if (status === 'eol') problems.push(v)
    else if (status === 'unknown') unknown.push(v)
  }

  console.log(`Checked ${versions.length} version reference(s); supported minors: ${supported.join(', ')}.`)
  for (const v of unknown) {
    console.warn(`WARN: ${v.file}:${v.line} uses ${v.version} — not in the supported or EOL lists (unreleased yet?)`)
  }
  if (problems.length > 0) {
    console.error('End-of-life Kubernetes versions found in getting-started docs:')
    for (const v of problems) {
      console.error(`  ${v.file}:${v.line}  ${v.version}  (1.${v.minor.slice(2)} was EOL on ${eol[v.minor]})`)
    }
    console.error('Update the examples to a currently supported version (see https://kubernetes.io/releases/).')
    process.exit(1)
  }
  console.log('All referenced Kubernetes versions are currently supported.')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
