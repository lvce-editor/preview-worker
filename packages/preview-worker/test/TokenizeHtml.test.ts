import { expect, test } from '@jest/globals'
import * as HtmlTokenType from '../src/parts/HtmlTokenType/HtmlTokenType.ts'
import * as TokenizeHtml from '../src/parts/TokenizeHtml/TokenizeHtml.ts'

// Helper to extract token types and texts
const getTokens = (html: string): Array<{ text: string; type: number }> => {
  return TokenizeHtml.tokenizeHtml(html).map((t: Readonly<{ text: string; type: number }>) => ({ text: t.text, type: t.type }))
}

// Basic script tag tokenization
test('tokenizeHtml should tokenize empty script tag', () => {
  const tokens = getTokens('<script></script>')
  expect(tokens).toStrictEqual([
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: 'script', type: HtmlTokenType.TagNameStart },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: '/', type: HtmlTokenType.ClosingTagSlash },
    { text: 'script', type: HtmlTokenType.TagNameEnd },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
  ])
})

test('tokenizeHtml should tokenize script with simple content', () => {
  const tokens = getTokens('<script>alert("hello")</script>')
  expect(tokens).toStrictEqual([
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: 'script', type: HtmlTokenType.TagNameStart },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
    { text: 'alert("hello")', type: HtmlTokenType.Content },
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: '/', type: HtmlTokenType.ClosingTagSlash },
    { text: 'script', type: HtmlTokenType.TagNameEnd },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
  ])
})

// Critical test: JS with < operator should not break
test('tokenizeHtml should handle script content containing less-than operator', () => {
  const tokens = getTokens('<script>if (a < b) { alert("hi") }</script>')
  expect(tokens).toStrictEqual([
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: 'script', type: HtmlTokenType.TagNameStart },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
    { text: 'if (a < b) { alert("hi") }', type: HtmlTokenType.Content },
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: '/', type: HtmlTokenType.ClosingTagSlash },
    { text: 'script', type: HtmlTokenType.TagNameEnd },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
  ])
})

test.each([
  {
    expected: 'for (let i = 0; i < 10; i++) { if (i < 5) {} }',
    html: '<script>for (let i = 0; i < 10; i++) { if (i < 5) {} }</script>',
    marker: 'for',
    name: 'tokenizeHtml should handle script content with multiple < operators',
  },
  {
    expected: 'if (a > b) {}',
    html: '<script>if (a > b) {}</script>',
    marker: 'if',
    name: 'tokenizeHtml should handle script content with > operator',
  },
  {
    expected: 'const html = `<div>hello</div>`',
    html: '<script>const html = `<div>hello</div>`</script>',
    marker: 'const',
    name: 'tokenizeHtml should handle script content with template literals',
  },
  {
    expected: `function test() {
  if (a < b) {
    return a;
  }
  return b;
}`,
    html: `<script>function test() {
  if (a < b) {
    return a;
  }
  return b;
}</script>`,
    marker: 'function',
    name: 'tokenizeHtml should handle script with multiline content',
  },
  {
    expected: 'document.body.innerHTML = "<p>Hello</p>"',
    html: `<script>document.body.innerHTML = "<p>Hello</p>"</script>`,
    marker: 'document',
    name: 'tokenizeHtml should handle script with HTML-like strings',
  },
  { expected: 'var x = 1;', html: '<script>var x = 1;', marker: 'var', name: 'tokenizeHtml should handle script with no closing tag' },
  { expected: 'var x = 1;', html: '<SCRIPT>var x = 1;</SCRIPT>', marker: 'var', name: 'tokenizeHtml should handle case-insensitive script tag' },
  {
    expected: 'const fn = (a) => a < 10 ? a : 10',
    html: `<script>const fn = (a) => a < 10 ? a : 10</script>`,
    marker: '=>',
    name: 'tokenizeHtml should handle script with arrow functions',
  },
  {
    expected: 'const re = /<div>/g',
    html: `<script>const re = /<div>/g</script>`,
    marker: 'const re',
    name: 'tokenizeHtml should handle script with regex containing angle brackets',
  },
  {
    expected: 'const arr = new Array<number>(10)',
    html: `<script>const arr = new Array<number>(10)</script>`,
    marker: 'Array',
    name: 'tokenizeHtml should handle script with generics-like syntax',
  },
] as const)('$name', ({ expected, html, marker }) => {
  const tokens = getTokens(html)
  const contentToken = tokens.find((token) => token.type === HtmlTokenType.Content && token.text.includes(marker))
  expect(contentToken).toBeDefined()
  expect(contentToken!.text).toBe(expected)
})

test('tokenizeHtml should handle script with attributes', () => {
  const tokens = getTokens('<script type="module">console.log("hi")</script>')
  expect(tokens[0]).toStrictEqual({ text: '<', type: HtmlTokenType.OpeningAngleBracket })
  expect(tokens[1]).toStrictEqual({ text: 'script', type: HtmlTokenType.TagNameStart })
  // Find the content token
  const contentToken = tokens.find((t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.Content && t.text.includes('console'))
  expect(contentToken).toBeDefined()
  expect(contentToken!.text).toBe('console.log("hi")')
})

test('tokenizeHtml should handle script tag followed by other content', () => {
  const tokens = getTokens('<script>var x = 1;</script><div>hello</div>')
  const scriptContent = tokens.find((t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.Content && t.text.includes('var'))
  expect(scriptContent).toBeDefined()
  expect(scriptContent!.text).toBe('var x = 1;')
  // Should also have div tokens after
  const divStart = tokens.find((t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.TagNameStart && t.text === 'div')
  expect(divStart).toBeDefined()
})

test('tokenizeHtml should handle multiple script tags', () => {
  const tokens = getTokens('<script>var a = 1;</script><script>var b = 2;</script>')
  const contentTokens = tokens.filter((t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.Content)
  expect(contentTokens).toHaveLength(2)
  expect(contentTokens[0].text).toBe('var a = 1;')
  expect(contentTokens[1].text).toBe('var b = 2;')
})

// Style tag raw text handling (similar to script)
test('tokenizeHtml should handle style content with angle brackets', () => {
  // This is unusual in CSS but should be handled correctly
  const css = 'div { content: "<" }'
  const tokens = getTokens(`<style>${css}</style>`)
  const contentToken = tokens.find((t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.Content && t.text.includes('div'))
  expect(contentToken).toBeDefined()
  expect(contentToken!.text).toBe(css)
})

test('tokenizeHtml should handle style tag with normal CSS', () => {
  const css = 'body { color: red; }'
  const tokens = getTokens(`<style>${css}</style>`)
  const contentToken = tokens.find((t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.Content && t.text === css)
  expect(contentToken).toBeDefined()
})

test('tokenizeHtml should handle empty style tag', () => {
  const tokens = getTokens('<style></style>')
  expect(tokens).toStrictEqual([
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: 'style', type: HtmlTokenType.TagNameStart },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: '/', type: HtmlTokenType.ClosingTagSlash },
    { text: 'style', type: HtmlTokenType.TagNameEnd },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
  ])
})

// Edge cases

test('tokenizeHtml should still tokenize normal html correctly', () => {
  const tokens = getTokens('<div>hello</div>')
  expect(tokens).toStrictEqual([
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: 'div', type: HtmlTokenType.TagNameStart },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
    { text: 'hello', type: HtmlTokenType.Content },
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: '/', type: HtmlTokenType.ClosingTagSlash },
    { text: 'div', type: HtmlTokenType.TagNameEnd },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
  ])
})

test('tokenizeHtml should handle punctuation in multiline html comments', () => {
  const tokens = getTokens(`<div>before</div><!-- Pedestrians use staggered, separate sidewalk bands:
the rear pair travels above the far lane. --><div>after</div>`)
  const divStartTokens = tokens.filter((token) => token.type === HtmlTokenType.TagNameStart && token.text === 'div')
  const contentTokens = tokens.filter((token) => token.type === HtmlTokenType.Content)

  expect(divStartTokens).toHaveLength(2)
  expect(contentTokens.map((token) => token.text)).toStrictEqual(['before', 'after'])
})

test('tokenizeHtml should handle single quoted attributes', () => {
  const tokens = getTokens("<div id='greeting' class='message'>hello</div>")
  expect(tokens).toStrictEqual([
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: 'div', type: HtmlTokenType.TagNameStart },
    { text: ' ', type: HtmlTokenType.WhitespaceInsideOpeningTag },
    { text: 'id', type: HtmlTokenType.AttributeName },
    { text: '=', type: HtmlTokenType.AttributeEqualSign },
    { text: "'", type: HtmlTokenType.AttributeQuoteStart },
    { text: 'greeting', type: HtmlTokenType.AttributeValue },
    { text: "'", type: HtmlTokenType.AttributeQuoteEnd },
    { text: ' ', type: HtmlTokenType.WhitespaceInsideOpeningTag },
    { text: 'class', type: HtmlTokenType.AttributeName },
    { text: '=', type: HtmlTokenType.AttributeEqualSign },
    { text: "'", type: HtmlTokenType.AttributeQuoteStart },
    { text: 'message', type: HtmlTokenType.AttributeValue },
    { text: "'", type: HtmlTokenType.AttributeQuoteEnd },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
    { text: 'hello', type: HtmlTokenType.Content },
    { text: '<', type: HtmlTokenType.OpeningAngleBracket },
    { text: '/', type: HtmlTokenType.ClosingTagSlash },
    { text: 'div', type: HtmlTokenType.TagNameEnd },
    { text: '>', type: HtmlTokenType.ClosingAngleBracket },
  ])
})

test('tokenizeHtml should handle script between other elements', () => {
  const tokens = getTokens('<div>before</div><script>if (a < b) {}</script><div>after</div>')
  const contentTokens = tokens.filter((t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.Content)
  expect(contentTokens.map((t: Readonly<{ text: string; type: number }>) => t.text)).toStrictEqual(['before', 'if (a < b) {}', 'after'])
})

test('tokenizeHtml should handle script with JSX-like content', () => {
  const js = 'const el = React.createElement("div", null, "hello")'
  const tokens = getTokens(`<script>${js}</script>`)
  const contentToken = tokens.find(
    (t: Readonly<{ text: string; type: number }>) => t.type === HtmlTokenType.Content && t.text.includes('createElement'),
  )
  expect(contentToken).toBeDefined()
  expect(contentToken!.text).toBe(js)
})
