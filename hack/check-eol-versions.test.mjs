import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSupportedMinors, parseEolDates, classify, scanVersions } from './check-eol-versions.mjs'

// Minimal fixture mirroring the structure of https://kubernetes.io/releases/
const FIXTURE = `
<h2>Release History</h2>
<p>The Kubernetes project maintains release branches for the most recent
three minor releases (1.37, 1.36, 1.35).</p>
<h2>End-of-Life Releases</h2>
<div><table class="release-eol-versions table table-striped col-md-8">
<thead class=thead><tr><th class=col-md-2>Minor Version</th><th class=col-md-2>Final Patch Release</th><th class=col-md-2>End Of Life Date</th></tr></thead>
<tbody>
<tr><td><a href=/releases/1.34/>1.34</a></td><td>1.34.13</td><td><time title="End of life">2026-10-27</time></td></tr>
<tr><td><a href=/releases/1.33/>1.33</a></td><td>1.33.13</td><td><time title="End of life">2026-06-28</time></td></tr>
</tbody>
</table></div>
`

test('parseSupportedMinors extracts the three current minors', () => {
  assert.deepEqual(parseSupportedMinors(FIXTURE), ['1.37', '1.36', '1.35'])
  assert.deepEqual(parseSupportedMinors('<p>no release data here</p>'), [])
})

test('parseEolDates extracts the EOL table rows', () => {
  assert.deepEqual(parseEolDates(FIXTURE), { '1.34': '2026-10-27', '1.33': '2026-06-28' })
  assert.deepEqual(parseEolDates('<p>no table</p>'), {})
})

test('classify distinguishes supported, EOL, future-EOL and unknown', () => {
  const supported = ['1.37', '1.36', '1.35']
  const eol = { '1.34': '2026-10-27', '1.33': '2026-06-28', '1.32': '2027-01-01' }
  const today = '2026-12-10'
  assert.equal(classify('1.37', supported, eol, today), 'supported')
  assert.equal(classify('1.34', supported, eol, today), 'eol')
  assert.equal(classify('1.33', supported, eol, today), 'eol')
  assert.equal(classify('1.32', supported, eol, today), 'supported') // EOL date in the future
  assert.equal(classify('1.31', supported, eol, today), 'unknown')
})

test('scanVersions finds x.y.z references with line numbers', () => {
  const files = new Map([
    ['seed/aws.md', 'spec:\n  kubernetes:\n    version: 1.37.4\nother 1.2.3 text'],
    ['first-shoot/index.md', 'nothing here\nversion: 1.33.4'],
  ])
  assert.deepEqual(scanVersions(files), [
    { file: 'seed/aws.md', line: 3, version: '1.37.4', minor: '1.37' },
    { file: 'seed/aws.md', line: 4, version: '1.2.3', minor: '1.2' },
    { file: 'first-shoot/index.md', line: 2, version: '1.33.4', minor: '1.33' },
  ])
})
