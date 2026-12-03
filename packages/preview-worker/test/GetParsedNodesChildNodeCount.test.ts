import { expect, test } from '@jest/globals'
import { getParsedNodesChildNodeCount } from '../src/parts/GetParsedNodesChildNodeCount/GetParsedNodesChildNodeCount.ts'
import * as ParseHtml from '../src/parts/ParseHtml/ParseHtml.ts'

test.each([
  { html: '', name: 'getParsedNodesChildNodeCount should return 0 for empty string', rootCount: 0 },
  { html: '<div></div>', name: 'getParsedNodesChildNodeCount should return 1 for single element', rootCount: 1 },
  { html: '<div></div><span></span>', name: 'getParsedNodesChildNodeCount should return 2 for two sibling elements', rootCount: 2 },
  { html: '<div></div><span></span><p></p>', name: 'getParsedNodesChildNodeCount should return 3 for three sibling elements', rootCount: 3 },
  { html: '<div><span></span></div>', name: 'getParsedNodesChildNodeCount should count nested elements as 1', rootCount: 1 },
  { html: 'Hello World', name: 'getParsedNodesChildNodeCount should handle text nodes', rootCount: 1 },
  { html: 'Text<div></div>More text', name: 'getParsedNodesChildNodeCount should count mixed content', rootCount: 3 },
  { html: '<br><hr><img>', name: 'getParsedNodesChildNodeCount should handle self-closing tags', rootCount: 3 },
  { html: '<div><span></span></div><p>text</p>', name: 'getParsedNodesChildNodeCount should count complex structure', rootCount: 2 },
  { html: '<div><div><div></div></div></div>', name: 'getParsedNodesChildNodeCount should handle deeply nested structure', rootCount: 1 },
  {
    html: '<header><h1>Title</h1></header><main><p>Content</p></main>',
    name: 'getParsedNodesChildNodeCount should count multiple root elements with nesting',
    rootCount: 2,
  },
] as const)('$name', ({ html, rootCount }) => {
  const parsed = ParseHtml.parseHtml(html, []).dom
  expect(getParsedNodesChildNodeCount(parsed)).toBe(rootCount)
})
