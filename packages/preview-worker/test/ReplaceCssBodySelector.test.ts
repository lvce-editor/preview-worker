import { expect, test } from '@jest/globals'
import * as ReplaceCssBodySelector from '../src/parts/ReplaceCssBodySelector/ReplaceCssBodySelector.ts'

const normalizeWhitespace = (value: string): string => value.replaceAll(/\s+/g, ' ').trim()

test.each([
  { css2: 'body { color: red; }', expected: '.Preview .Html .Body {  color: red;  }', name: 'should replace simple body selector' },
  {
    css2: 'body, div { margin: 0; }',
    expected: '.Preview .Html .Body, .Preview div {  margin: 0;  }',
    name: 'should replace body in combined selectors',
  },
  {
    css2: 'body { color: red; } body p { margin: 10px; }',
    expected: '.Preview .Html .Body {  color: red;  } .Preview .Html .Body p {  margin: 10px;  }',
    name: 'should replace multiple body selectors',
  },
  { css2: 'tbody { border: 1px solid; }', expected: '.Preview tbody {  border: 1px solid;  }', name: 'should not replace tbody' },
  {
    css2: 'somebody { color: blue; } anybody-class { display: none; }',
    expected: '.Preview somebody {  color: blue;  } .Preview anybody-class {  display: none;  }',
    name: 'should not replace body as part of another word',
  },
  {
    css2: 'body:hover { background: yellow; }',
    expected: '.Preview .Html .Body:hover {  background: yellow;  }',
    name: 'should handle body with pseudo-classes',
  },
  {
    css2: 'body::before { content: ""; }',
    expected: '.Preview .Html .Body::before {  content: "";  }',
    name: 'should handle body with pseudo-elements',
  },
  {
    css2: 'body > * { box-sizing: border-box; }',
    expected: '.Preview .Html .Body > * {  box-sizing: border-box;  }',
    name: 'should handle body with descendant selectors',
  },
  { css2: '', expected: '', name: 'should handle empty CSS string' },
  {
    css2: 'div { color: green; } p { margin: 5px; }',
    expected: '.Preview div {  color: green;  } .Preview p {  margin: 5px;  }',
    name: 'should handle CSS without body selector',
  },
  {
    css2: `body {
  color: red;
  background: white;
}`,
    expected: `.Preview .Html .Body {
  color: red;
  background: white;
 }`,
    name: 'should handle body with newlines',
  },
  {
    css2: 'body { font-size: 16px; } .container body { display: flex; }',
    expected: '.Preview .Html .Body {  font-size: 16px;  } .container .Preview .Html .Body {  display: flex;  }',
    name: 'should handle multiple body selectors in different contexts',
  },
  { css2: '* { box-sizing: border-box; }', expected: '.Preview * {  box-sizing: border-box;  }', name: 'should scope universal selector' },
  {
    css2: '* { margin: 0; } * { padding: 0; }',
    expected: '.Preview * {  margin: 0;  } .Preview * {  padding: 0;  }',
    name: 'should scope multiple universal selectors',
  },
  {
    css2: '*:hover { outline: 1px solid red; }',
    expected: '.Preview *:hover {  outline: 1px solid red;  }',
    name: 'should scope universal selector with pseudo-classes',
  },
] as const)('$name', ({ css2, expected }) => {
  const css = css2
  const result = ReplaceCssBodySelector.replaceCssBodySelector(css)
  expect(result).toBe(expected)
})

test('should handle both body and universal selectors', () => {
  const css = 'body { color: black; } * { box-sizing: border-box; }'
  const result = ReplaceCssBodySelector.replaceCssBodySelector(css)
  expect(result).toBe('.Preview .Html .Body {  color: black;  } .Preview * {  box-sizing: border-box;  }')
})

test('should scope rules after malformed css and prevent root breakout', () => {
  const css = '#target { color: rgb(0, 0, 255); } } :root { background-color: rgb(255, 0, 0) !important; }'
  const result = ReplaceCssBodySelector.replaceCssBodySelector(css)
  expect(result).toContain('.Preview #target {  color: rgb(0, 0, 255);  }')
  expect(result).toContain('.Preview {  background-color: rgb(255, 0, 0) !important;  }')
  expect(result).not.toContain(' } :root {')
})

test.each([
  { css: 'html { color: red; }', expected: '.Preview .Html { color: red; }', name: 'should replace html selector with preview selector' },
  { css: ':root { color: red; }', expected: '.Preview { color: red; }', name: 'should replace root selector with preview html selector' },
  {
    css: 'html, body, main { margin: 0; }',
    expected: '.Preview .Html, .Preview .Html .Body, .Preview main { margin: 0; }',
    name: 'should replace html and body in combined selectors',
  },
  {
    css: '.Preview button, button { border: 0; }',
    expected: '.Preview button, .Preview button { border: 0; }',
    name: 'should keep already scoped selector unchanged and scope remaining selectors',
  },
  {
    css: 'div:not(.a, .b), span { color: blue; }',
    expected: '.Preview div:not(.a, .b), .Preview span { color: blue; }',
    name: 'should handle selector list with not pseudo class commas',
  },
  {
    css: ':is(body, html, main) { display: block; }',
    expected: '.Preview :is(.Preview .Html .Body, .Preview .Html, main) { display: block; }',
    name: 'should handle selector list with is pseudo class commas',
  },
  {
    css: '[data-value="a,b"], body { color: red; }',
    expected: '.Preview [data-value="a,b"], .Preview .Html .Body { color: red; }',
    name: 'should handle attribute selector containing comma',
  },
  {
    css: '@media (max-width: 500px) { body { color: red; } div { margin: 0; } }',
    expected: '@media (max-width: 500px) { .Preview .Html .Body { color: red; } .Preview div { margin: 0; } }',
    name: 'should scope selectors in media query',
  },
  {
    css: '@supports (display: grid) { body { display: grid; } }',
    expected: '@supports (display: grid) { .Preview .Html .Body { display: grid; } }',
    name: 'should scope selectors in supports query',
  },
  {
    css: '@container sidebar (min-width: 300px) { body { font-size: 12px; } }',
    expected: '@container sidebar (min-width: 300px) { .Preview .Html .Body { font-size: 12px; } }',
    name: 'should scope selectors in container query',
  },
  {
    css: '@layer theme { html { color: black; } }',
    expected: '@layer theme { .Preview .Html { color: black; } }',
    name: 'should scope selectors in layer blocks',
  },
  {
    css: '@scope (.card) { body { padding: 8px; } }',
    expected: '@scope (.card) { .Preview .Html .Body { padding: 8px; } }',
    name: 'should scope selectors in scope blocks',
  },
  {
    css: '@document url-prefix("https://example.com") { body { color: green; } }',
    expected: '@document url-prefix("https://example.com") { .Preview .Html .Body { color: green; } }',
    name: 'should scope selectors in document blocks',
  },
  {
    css: '@media (min-width: 500px) { @supports (display: flex) { body { display: flex; } } }',
    expected: '@media (min-width: 500px) { @supports (display: flex) { .Preview .Html .Body { display: flex; } } }',
    name: 'should recurse through nested media and supports blocks',
  },
  {
    css: '.card { & .title { color: red; } }',
    expected: '.Preview .card { & .title { color: red; } }',
    name: 'should support css nesting syntax under scoped parent',
  },
  {
    css: 'body { & .title { color: red; } }',
    expected: '.Preview .Html .Body { & .title { color: red; } }',
    name: 'should support css nesting syntax with body as parent selector',
  },
  {
    css: '@media (min-width: 700px) { .a { & .b { color: red; } } }',
    expected: '@media (min-width: 700px) { .Preview .a { & .b { color: red; } } }',
    name: 'should scope deeply nested rule content in media query',
  },
  {
    css: '.html-body-mix { color: red; } .somebody { color: blue; }',
    expected: '.Preview .html-body-mix { color: red; } .Preview .somebody { color: blue; }',
    name: 'should handle class names that include html or body substrings',
  },
  {
    css: 'div { color: red; } } } span { color: blue; }',
    expected: '.Preview div { color: red; } .Preview span { color: blue; }',
    name: 'should ignore unmatched closing braces between valid rules',
  },
  {
    css: 'div { color: red; } p { color: blue;',
    expected: '.Preview div { color: red; }',
    name: 'should keep valid rules before malformed unclosed block',
  },
] as const)('$name', ({ css, expected }) => {
  const result = ReplaceCssBodySelector.replaceCssBodySelector(css)
  expect(normalizeWhitespace(result)).toBe(expected)
})

test('should keep comments inside declarations', () => {
  const css = 'body { color: red; /* keep-me */ background: white; }'
  const result = ReplaceCssBodySelector.replaceCssBodySelector(css)
  expect(result).toContain('/* keep-me */')
  expect(normalizeWhitespace(result)).toContain('.Preview .Html .Body { color: red; /* keep-me */ background: white; }')
})

test.each([
  {
    css: 'body { color: red; } /* between */ div { color: blue; }',
    expectedParts: ['.Preview .Html .Body { color: red; }', '.Preview div { color: blue; }'],
    name: 'should process rules separated by comments',
  },
  {
    css: '@keyframes fade { from { opacity: 0; } to { opacity: 1; } } body { animation: fade 1s; }',
    expectedParts: ['@keyframes fade { from { opacity: 0; } to { opacity: 1; } }', '.Preview .Html .Body { animation: fade 1s; }'],
    name: 'should preserve keyframes without scoping inside keyframes',
  },
  {
    css: '@font-face { font-family: test; src: url(test.woff2); } body { font-family: test; }',
    expectedParts: ['@font-face { font-family: test; src: url(test.woff2); }', '.Preview .Html .Body { font-family: test; }'],
    name: 'should preserve font-face blocks',
  },
  {
    css: '@page { margin: 1cm; } body { color: black; }',
    expectedParts: ['@page { margin: 1cm; }', '.Preview .Html .Body { color: black; }'],
    name: 'should preserve page blocks',
  },
  {
    css: '@import url("./foo.css"); body { color: red; }',
    expectedParts: ['@import url("./foo.css");', '.Preview .Html .Body { color: red; }'],
    name: 'should preserve import statements',
  },
  {
    css: '@import url("a.css"); @media (min-width: 1px) { body { margin: 0; } } main { padding: 4px; }',
    expectedParts: ['@import url("a.css");', '@media (min-width: 1px) { .Preview .Html .Body { margin: 0; } }', '.Preview main { padding: 4px; }'],
    name: 'should scope multiple top-level at-rule and normal rule combinations',
  },
] as const)('$name', ({ css, expectedParts }) => {
  const result = normalizeWhitespace(ReplaceCssBodySelector.replaceCssBodySelector(css))
  for (const expected of expectedParts) {
    expect(result).toContain(expected)
  }
})
