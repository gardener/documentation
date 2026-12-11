#!/usr/bin/env node
/**
 * Checks that every fenced YAML example in the getting-started
 * documentation parses as valid YAML (single or multi-document).
 *
 * This is a syntax check only — it does not validate fields against the
 * Gardener API (placeholders such as `base64(<value>)` are intentional and
 * parse as plain strings). It catches the common breakage mode of docs
 * edits: a pasted manifest with broken indentation, tabs, or an unclosed
 * fence that only fails for the reader when they try to apply it.
 *
 * Usage: node hack/check-yaml-examples.mjs
 * Exit codes: 0 = all examples parse, 1 = unparseable example found.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadAll } from 'js-yaml'

const DOCS_DIR = join(dirname(fileURLToPath(import.meta.url)), '../hugo/content/docs/getting-started')

/**
 * Extracts the bodies of fenced ```yaml / ```yml blocks from a markdown
 * document, with the 1-based line number where each block starts.
 * @param {string} content markdown source
 * @returns {Array<{startLine: number, body: string}>}
 */
export function extractYamlBlocks(content) {
  const lines = content.split('\n')
  const blocks = []
  let inBlock = false
  let collecting = false
  let body = []
  let startLine = 0
  let fence = ''
  let indent = 0
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!inBlock) {
      const opener = /^( {0,3})(`{3,}|~{3,})(.*)$/.exec(line)
      if (opener) {
        inBlock = true
        fence = opener[2]
        indent = opener[1].length
        // Track every fence, including non-YAML ones: a ```yaml example
        // inside a ````markdown block is literal text, not an example.
        collecting = /^(yaml|yml)\s*$/.test(opener[3])
        startLine = i + 1
        body = []
      }
    } else {
      // CommonMark: the closer uses the same character and at least as many
      // characters as the opener.
      const closer = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line)
      if (closer && closer[1][0] === fence[0] && closer[1].length >= fence.length) {
        if (collecting) blocks.push({ startLine, body: body.join('\n') })
        inBlock = false
      } else if (collecting) {
        // CommonMark strips up to the opener's indentation from each line.
        body.push(line.replace(new RegExp(`^ {0,${indent}}`), ''))
      }
    }
  }
  if (inBlock && collecting) blocks.push({ startLine, body: body.join('\n'), unclosed: true })
  return blocks
}

/**
 * Parses a YAML example (may contain multiple documents) and returns the
 * parsed documents. Throws on invalid YAML or an unclosed fence.
 * @param {{body: string, unclosed?: boolean}} block
 */
export function parseYamlBlock(block) {
  if (block.unclosed) throw new Error('unclosed ```yaml fence')
  return loadAll(block.body)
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
  const files = collectMarkdownFiles(DOCS_DIR).map((f) => [f, readFileSync(f, 'utf8')])
  const errors = []
  let count = 0
  for (const [file, content] of files) {
    const rel = file.slice(DOCS_DIR.length + 1)
    for (const block of extractYamlBlocks(content)) {
      count++
      try {
        parseYamlBlock(block)
      } catch (err) {
        errors.push(`${rel}:${block.startLine} — ${err.message.split('\n')[0]}`)
      }
    }
  }

  if (errors.length > 0) {
    console.error(`${errors.length} of ${count} YAML example(s) in getting-started do not parse:`)
    for (const e of errors) console.error(`  ${e}`)
    process.exit(1)
  }
  console.log(`All ${count} YAML example(s) in getting-started parse as valid YAML.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
