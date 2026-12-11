import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRobotsTxt } from './robots.ts'

test('robots.txt allows crawling and points at the sitemap', () => {
  assert.equal(
    createRobotsTxt('https://docs.example.com'),
    'User-agent: *\nAllow: /\n\nSitemap: https://docs.example.com/sitemap.xml\n',
  )
})

test('robots.txt normalizes a trailing slash on the hostname', () => {
  assert.match(createRobotsTxt('https://docs.example.com/'), /Sitemap: https:\/\/docs\.example\.com\/sitemap\.xml/)
})

test('staging builds allow crawling so the noindex meta tag is readable', () => {
  assert.equal(createRobotsTxt('https://staging.example.com', true), 'User-agent: *\nAllow: /\n')
})
