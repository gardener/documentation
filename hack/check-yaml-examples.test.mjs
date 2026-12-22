import test from 'node:test'
import assert from 'node:assert/strict'
import { extractYamlBlocks, parseYamlBlock } from './check-yaml-examples.mjs'

test('extractYamlBlocks finds yaml fences and their start lines', () => {
  const md = [
    '# Title',
    '',
    '```yaml',
    'apiVersion: v1',
    'kind: Secret',
    '```',
    '',
    '```bash',
    'kubectl apply -f x.yaml',
    '```',
    '',
    '```yml',
    'a: 1',
    '```',
  ].join('\n')
  const blocks = extractYamlBlocks(md)
  assert.equal(blocks.length, 2)
  assert.equal(blocks[0].startLine, 3)
  assert.equal(blocks[0].body, 'apiVersion: v1\nkind: Secret')
  assert.equal(blocks[1].startLine, 12)
})

test('extractYamlBlocks accepts longer closers and tilde fences', () => {
  const md = [
    '````yaml',
    'a: 1',
    '````',
    '',
    '~~~yaml',
    'b: 2',
    '~~~',
    '',
    '```yaml',
    'c: 3',
    '~~~',
    '```',
  ].join('\n')
  const blocks = extractYamlBlocks(md)
  assert.deepEqual(blocks.map(b => b.body), ['a: 1', 'b: 2', 'c: 3\n~~~'])
})

test('extractYamlBlocks ignores yaml-looking text inside other fences', () => {
  const md = ['````markdown', '```yaml', 'a: [', '```', '````'].join('\n')
  assert.deepEqual(extractYamlBlocks(md), [])
})

test('extractYamlBlocks strips the opener indentation from the body', () => {
  const md = ['  ```yaml', '  a: 1', 'b: 2', '  ```'].join('\n')
  const [block] = extractYamlBlocks(md)
  assert.equal(block.body, 'a: 1\nb: 2')
})

test('extractYamlBlocks reports an unclosed fence', () => {
  const blocks = extractYamlBlocks('```yaml\na: 1')
  assert.equal(blocks.length, 1)
  assert.equal(blocks[0].unclosed, true)
})

test('parseYamlBlock parses single and multi-document examples', () => {
  const [secret, gardenlet] = parseYamlBlock({
    body: 'apiVersion: v1\nkind: Secret\n---\napiVersion: seedmanagement.gardener.cloud/v1alpha1\nkind: Gardenlet',
  })
  assert.equal(secret.kind, 'Secret')
  assert.equal(gardenlet.kind, 'Gardenlet')
})

test('parseYamlBlock accepts intentional placeholder values', () => {
  const [doc] = parseYamlBlock({
    body: 'data:\n  password: base64(<value>)\n  kubeconfig: base64(kubeconfig-of-the-cluster)',
  })
  assert.equal(doc.data.password, 'base64(<value>)')
})

test('parseYamlBlock rejects invalid YAML', () => {
  assert.throws(() => parseYamlBlock({ body: 'a:\n  b: [unclosed' }))
  assert.throws(() => parseYamlBlock({ body: '', unclosed: true }))
})
