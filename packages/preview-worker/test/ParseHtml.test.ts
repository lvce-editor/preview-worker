import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import { parseHtml, parseHtmlDom } from '../src/parts/ParseHtml/ParseHtml.ts'

// Basic HTML parsing tests
test.each([
  { args: ['', []], expected: [], name: 'parseHtml should parse empty string' },
  {
    args: ['<!DOCTYPE html><div></div>', []],
    expected: [{ childCount: 0, type: VirtualDomElements.Div }],
    name: 'parseHtml should parse <!DOCTYPE html> and ignore it',
  },
  {
    args: ['<!DOCTYPE html><div>Hello</div>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: 'Hello', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse DOCTYPE with content after it',
  },
  { args: ['<div></div>', []], expected: [{ childCount: 0, type: VirtualDomElements.Div }], name: 'parseHtml should parse simple div tag' },
  { args: ['<span></span>', []], expected: [{ childCount: 0, type: VirtualDomElements.Span }], name: 'parseHtml should parse simple span tag' },
  { args: ['<p></p>', []], expected: [{ childCount: 0, type: VirtualDomElements.P }], name: 'parseHtml should parse paragraph tag' },
  { args: ['Hello World', []], expected: [text('Hello World')], name: 'parseHtml should parse text content' },
  {
    args: ['<div>Hello</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello')],
    name: 'parseHtml should parse text inside div',
  },
  {
    args: ['<div>Hello</div><div>World</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello'), { childCount: 1, type: VirtualDomElements.Div }, text('World')],
    name: 'parseHtml should parse multiple text nodes',
  },
  {
    args: ['<div><span></span></div>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Span },
    ],
    name: 'parseHtml should parse nested tags',
  },
  {
    args: ['<div><p><span></span></p></div>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 1, type: VirtualDomElements.P },
      { childCount: 0, type: VirtualDomElements.Span },
    ],
    name: 'parseHtml should parse deeply nested tags',
  },
  {
    args: ['<div><div><div></div></div></div>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Div },
    ],
    name: 'parseHtml should handle multiple levels of nesting',
  },
  {
    args: ['<div data-id="123"></div>', ['data-id']],
    expected: [{ childCount: 0, 'data-id': '123', type: VirtualDomElements.Div }],
    name: 'parseHtml should allow specified attributes',
  },
  {
    args: ['<div onclick="alert()"></div>', []],
    expected: [{ childCount: 0, type: VirtualDomElements.Div }],
    name: 'parseHtml should not allow unspecified attributes',
  },
  {
    args: ['<div data-id="123" title="test"></div>', ['data-id', 'title']],
    expected: [{ childCount: 0, 'data-id': '123', title: 'test', type: VirtualDomElements.Div }],
    name: 'parseHtml should allow multiple attributes when specified',
  },
  {
    args: ["<div id='greeting' class='message'></div>", ['id', 'class']],
    expected: [{ childCount: 0, className: 'message', id: 'greeting', type: VirtualDomElements.Div }],
    name: 'parseHtml should allow single quoted attributes',
  },
  {
    args: ['<div data-id="123" onclick="alert()"></div>', ['data-id']],
    expected: [{ childCount: 0, 'data-id': '123', type: VirtualDomElements.Div }],
    name: 'parseHtml should allow only specified attributes from multiple',
  },
  {
    args: ['<div class="container"></div>', ['class']],
    expected: [{ childCount: 0, className: 'container', type: VirtualDomElements.Div }],
    name: 'parseHtml should convert class attribute to className',
  },
  {
    args: ['<div class="container primary active"></div>', ['class']],
    expected: [{ childCount: 0, className: 'container primary active', type: VirtualDomElements.Div }],
    name: 'parseHtml should convert class with multiple values',
  },
  {
    args: ['<div class="outer"><span class="inner"></span></div>', ['class']],
    expected: [
      { childCount: 1, className: 'outer', type: VirtualDomElements.Div },
      { childCount: 0, className: 'inner', type: VirtualDomElements.Span },
    ],
    name: 'parseHtml should convert class on nested elements',
  },
  {
    args: ['<input type="text">', []],
    expected: [{ childCount: 0, inputType: 'text', type: VirtualDomElements.Input }],
    name: 'parseHtml should include type converted to inputType by default',
  },
  {
    args: ['<input type="password" id="myInput">', ['type', 'id']],
    expected: [{ childCount: 0, id: 'myInput', inputType: 'password', type: VirtualDomElements.Input }],
    name: 'parseHtml should convert type with other attributes',
  },
  { args: ['<br>', []], expected: [{ childCount: 0, type: VirtualDomElements.Br }], name: 'parseHtml should parse self-closing br tag' },
  { args: ['<img>', []], expected: [{ childCount: 0, type: VirtualDomElements.Img }], name: 'parseHtml should parse self-closing img tag' },
  { args: ['<hr>', []], expected: [{ childCount: 0, type: VirtualDomElements.Hr }], name: 'parseHtml should parse self-closing hr tag' },
  { args: ['<input>', []], expected: [{ childCount: 0, type: VirtualDomElements.Input }], name: 'parseHtml should parse self-closing input tag' },
  {
    args: ['<img src="test.jpg">', ['src']],
    expected: [{ childCount: 0, src: 'test.jpg', type: VirtualDomElements.Img }],
    name: 'parseHtml should handle attributes on self-closing tags',
  },
  {
    args: ['<div></div><span></span><p></p>', []],
    expected: [
      { childCount: 0, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Span },
      { childCount: 0, type: VirtualDomElements.P },
    ],
    name: 'parseHtml should parse multiple sibling elements',
  },
  {
    args: ['<div>First</div><div>Second</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('First'), { childCount: 1, type: VirtualDomElements.Div }, text('Second')],
    name: 'parseHtml should parse multiple divs with content',
  },
  {
    args: ['<ul><li>Item 1</li><li>Item 2</li></ul>', []],
    expected: [
      { childCount: 2, type: VirtualDomElements.Ul },
      { childCount: 1, type: VirtualDomElements.Li },
      text('Item 1'),
      { childCount: 1, type: VirtualDomElements.Li },
      text('Item 2'),
    ],
    name: 'parseHtml should parse list structure',
  },
  {
    args: ['<table><tr><td>Cell</td></tr></table>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Table },
      { childCount: 1, type: VirtualDomElements.Tr },
      { childCount: 1, type: VirtualDomElements.Td },
      text('Cell'),
    ],
    name: 'parseHtml should parse table structure',
  },
  {
    args: ['<h1>Title</h1>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.H1 }, text('Title')],
    name: 'parseHtml should parse heading with content',
  },
  {
    args: ['<h1>H1</h1><h2>H2</h2><h3>H3</h3>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.H1 },
      text('H1'),
      { childCount: 1, type: VirtualDomElements.H2 },
      text('H2'),
      { childCount: 1, type: VirtualDomElements.H3 },
      text('H3'),
    ],
    name: 'parseHtml should parse multiple heading levels',
  },
  {
    args: ['<h1>hello world</h1>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.H1 }, text('hello world')],
    name: 'parseHtml should parse h1 with hello world content',
  },
  {
    args: ['<h2>this is live updating html</h2>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.H2 }, text('this is live updating html')],
    name: 'parseHtml should parse h2 with live updating html content',
  },
  {
    args: ['<h1>hello world</h1>\n<h2>this is live updating html</h2>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.H1 },
      text('hello world'),
      text('\n'),
      { childCount: 1, type: VirtualDomElements.H2 },
      text('this is live updating html'),
    ],
    name: 'parseHtml should parse combined h1 and h2 elements',
  },
  {
    args: ['<form><input><button>Submit</button></form>', []],
    expected: [
      { childCount: 2, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Input },
      { childCount: 1, type: VirtualDomElements.Button },
      text('Submit'),
    ],
    name: 'parseHtml should parse form structure',
  },
  {
    args: ['<div>Hello   World</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello   World')],
    name: 'parseHtml should handle text with spaces',
  },
  {
    args: ['<div>Line1\nLine2</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Line1\nLine2')],
    name: 'parseHtml should handle text with newlines',
  },
  {
    args: ['<div>Text\twith\ttabs</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Text\twith\ttabs')],
    name: 'parseHtml should handle text with tabs',
  },
  {
    args: ['<a href="https://example.com" target="_blank" rel="noopener noreferrer">Link</a>', ['href', 'target', 'rel']],
    expected: [
      {
        childCount: 1,
        href: 'https://example.com',
        rel: 'noopener noreferrer',
        target: '_blank',
        type: VirtualDomElements.A,
      },
      text('Link'),
    ],
    name: 'parseHtml should parse anchor tag',
  },
  { args: ['<article></article>', []], expected: [{ childCount: 0, type: VirtualDomElements.Article }], name: 'parseHtml should parse article tag' },
  { args: ['<aside></aside>', []], expected: [{ childCount: 0, type: VirtualDomElements.Aside }], name: 'parseHtml should parse aside tag' },
  {
    args: ['<button>Click</button>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Button }, text('Click')],
    name: 'parseHtml should parse button tag',
  },
  { args: ['<header></header>', []], expected: [{ childCount: 0, type: VirtualDomElements.Header }], name: 'parseHtml should parse header tag' },
  { args: ['<footer></footer>', []], expected: [{ childCount: 0, type: VirtualDomElements.Footer }], name: 'parseHtml should parse footer tag' },
  { args: ['<main></main>', []], expected: [{ childCount: 0, type: VirtualDomElements.Div }], name: 'parseHtml should parse main tag' },
  { args: ['<nav></nav>', []], expected: [{ childCount: 0, type: VirtualDomElements.Nav }], name: 'parseHtml should parse nav tag' },
  { args: ['<section></section>', []], expected: [{ childCount: 0, type: VirtualDomElements.Section }], name: 'parseHtml should parse section tag' },
  {
    args: ['<strong>Bold</strong>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Strong },
      { childCount: 0, text: 'Bold', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse strong tag',
  },
  {
    args: ['<em>Italic</em>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Em },
      { childCount: 0, text: 'Italic', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse em tag',
  },
  {
    args: ['<code>const x = 1;</code>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Code },
      { childCount: 0, text: 'const x = 1;', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse code tag',
  },
  {
    args: ['<pre>Preformatted</pre>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Pre },
      { childCount: 0, text: 'Preformatted', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse pre tag',
  },
  {
    args: ['Text<div>Inside</div>More text', []],
    expected: [
      { childCount: 0, text: 'Text', type: VirtualDomElements.Text },
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: 'Inside', type: VirtualDomElements.Text },
      { childCount: 0, text: 'More text', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse mixed text and elements',
  },
  {
    args: ['<div><span>text</span></div>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 1, type: VirtualDomElements.Span },
      { childCount: 0, text: 'text', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse inline and block elements',
  },
  { args: ['<DIV></DIV>', []], expected: [{ childCount: 0, type: VirtualDomElements.Div }], name: 'parseHtml should handle tag case insensitivity' },
  {
    args: ['<div>  </div>', []],
    expected: [
      { childCount: 1, type: VirtualDomElements.Div },
      { childCount: 0, text: '  ', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should handle whitespace between tags',
  },
  {
    args: ['<br><hr><br>', []],
    expected: [
      { childCount: 0, type: VirtualDomElements.Br },
      { childCount: 0, type: VirtualDomElements.Hr },
      { childCount: 0, type: VirtualDomElements.Br },
    ],
    name: 'parseHtml should handle consecutive self-closing tags',
  },
  {
    args: ['<div id="test" class="cls"></div>', []],
    expected: [{ childCount: 0, className: 'cls', id: 'test', type: VirtualDomElements.Div }],
    name: 'parseHtml should handle empty allowedAttributes array with default common attributes',
  },
  {
    args: ['<div data-first="1" data-second="2" data-third="3"></div>', ['data-first', 'data-second', 'data-third']],
    expected: [{ childCount: 0, 'data-first': '1', 'data-second': '2', 'data-third': '3', type: VirtualDomElements.Div }],
    name: 'parseHtml should preserve attribute order when multiple allowed',
  },
  {
    args: ['<div><span></span><span></span></div>', []],
    expected: [
      { childCount: 2, type: VirtualDomElements.Div },
      { childCount: 0, type: VirtualDomElements.Span },
      { childCount: 0, type: VirtualDomElements.Span },
    ],
    name: 'parseHtml should maintain childCount property',
  },
  {
    args: ['<div data-user-id="42" data-role="admin"></div>', ['data-user-id', 'data-role']],
    expected: [{ childCount: 0, 'data-role': 'admin', 'data-user-id': '42', type: VirtualDomElements.Div }],
    name: 'parseHtml should handle data attributes',
  },
  {
    args: ['<div aria-label="Close" aria-hidden="true"></div>', ['aria-label', 'aria-hidden']],
    expected: [{ 'aria-hidden': 'true', 'aria-label': 'Close', childCount: 0, type: VirtualDomElements.Div }],
    name: 'parseHtml should handle aria attributes',
  },
  {
    args: ['<div style="color: red;"></div>', ['style']],
    expected: [{ childCount: 0, style: 'color: red;', type: VirtualDomElements.Div }],
    name: 'parseHtml should parse style attributes when allowed',
  },
  {
    args: ['<div style="color: red;"></div>', []],
    expected: [{ childCount: 0, style: 'color: red;', type: VirtualDomElements.Div }],
    name: 'parseHtml should parse style attributes by default',
  },
  {
    args: ['<button disabled>test button</button>', ['disabled']],
    expected: [
      { childCount: 1, disabled: 'disabled', type: VirtualDomElements.Button },
      { childCount: 0, text: 'test button', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse button with disabled attribute',
  },
  {
    args: ['<button disabled=false>button</button>', ['disabled']],
    expected: [
      { childCount: 1, disabled: 'false', type: VirtualDomElements.Button },
      { childCount: 0, text: 'button', type: VirtualDomElements.Text },
    ],
    name: 'parseHtml should parse button with disabled=false attribute',
  },
  {
    args: ['<html><div>Hello</div></html>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Hello')],
    name: 'parseHtml should skip html tag but process children',
  },
  {
    args: ['<meta charset="utf-8"><div>Content</div>', ['charset']],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')],
    name: 'parseHtml should completely skip meta tags',
  },
  {
    args: ['<title>Page Title</title><div>Content</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')],
    name: 'parseHtml should completely skip title tags and content',
  },
  {
    args: ['<body class="page">Hello</body>', []],
    expected: [{ childCount: 1, className: 'Body page', type: VirtualDomElements.Div }, text('Hello')],
    name: 'parseHtml should preserve user-provided body classes',
  },
  {
    args: ['<html><div><span>Text</span></div></html>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, { childCount: 1, type: VirtualDomElements.Span }, text('Text')],
    name: 'parseHtml should skip nested html tags',
  },
  {
    args: ['<title>This is a long page title</title><div>Content</div>', []],
    expected: [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')],
    name: 'parseHtml should handle title with multiple words',
  },
] as const)('$name', ({ args, expected }) => {
  expect(parseHtmlDom(args[0], args[1])).toStrictEqual(expected)
})

test('parseHtml should preserve inline SVG elements and attributes', () => {
  const result = parseHtmlDom(
    '<svg viewBox="0 0 100 100"><rect x="1" y="2" width="30" height="40"></rect><polygon points="0,0 10,0 5,10"></polygon><path d="M0 0 L10 10"></path><circle cx="5" cy="5" r="4"></circle></svg>',
    [],
  )

  expect(result).toStrictEqual([
    { childCount: 4, type: VirtualDomElements.Svg, viewBox: '0 0 100 100' },
    { childCount: 0, height: '40', type: VirtualDomElements.Rect, width: '30', x: '1', y: '2' },
    { childCount: 0, points: '0,0 10,0 5,10', type: VirtualDomElements.Polygon },
    { childCount: 0, d: 'M0 0 L10 10', type: VirtualDomElements.Path },
    { childCount: 0, cx: '5', cy: '5', r: '4', type: VirtualDomElements.Circle },
  ])
})

test('parseHtml should preserve em and i elements, nesting, text and attributes', () => {
  const result = parseHtmlDom(
    '<p id="parent" class="copy">before <em id="emphasis" class="em">emphasis <i id="italic" class="i">italic</i></em> after</p>',
    ['id', 'class'],
  )

  expect(result).toStrictEqual([
    { childCount: 3, className: 'copy', id: 'parent', type: VirtualDomElements.P },
    text('before '),
    { childCount: 2, className: 'em', id: 'emphasis', type: VirtualDomElements.Em },
    text('emphasis '),
    { childCount: 1, className: 'i', id: 'italic', type: VirtualDomElements.I },
    text('italic'),
    text(' after'),
  ])
})

// Type to inputType conversion tests
test.each([
  { name: 'parseHtml should convert type attribute to inputType', value: 'text', value2: '<input type="text">' },
  { name: 'parseHtml should convert type to inputType for number input', value: 'number', value2: '<input type="number">' },
  { name: 'parseHtml should convert type to inputType for email input', value: 'email', value2: '<input type="email">' },
  { name: 'parseHtml should convert type to inputType for checkbox input', value: 'checkbox', value2: '<input type="checkbox">' },
] as const)('$name', ({ value, value2 }) => {
  const expectedArray = [{ childCount: 0, inputType: value, type: VirtualDomElements.Input }]
  const result = parseHtmlDom(value2, ['type'])
  expect(result).toStrictEqual(expectedArray)
})

// Element-specific tests

// Text formatting tags

// Mixed content tests

// Edge cases

test('parseHtml should ignore attributes not in allowedAttributes', () => {
  const expectedArray = [{ childCount: 0, 'data-valid': 'yes', type: VirtualDomElements.Div }]
  const allowedAttributes = ['data-valid']
  const result = parseHtmlDom('<div data-valid="yes" data-invalid="no"></div>', allowedAttributes)
  expect(result).toStrictEqual(expectedArray)
})

// Complex real-world examples
test('parseHtml should parse full card structure', () => {
  const html =
    '<div class="card"><div class="card-header"><h2>Title</h2></div><div class="card-body"><p>Content</p></div><div class="card-footer"><button>Action</button></div></div>'
  const expectedArray = [
    { childCount: 3, className: 'card', type: VirtualDomElements.Div },
    { childCount: 1, className: 'card-header', type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.H2 },
    { childCount: 0, text: 'Title', type: VirtualDomElements.Text },
    { childCount: 1, className: 'card-body', type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.P },
    { childCount: 0, text: 'Content', type: VirtualDomElements.Text },
    { childCount: 1, className: 'card-footer', type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.Button },
    { childCount: 0, text: 'Action', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, ['class'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should parse navigation menu', () => {
  const html =
    '<nav class="navbar"><ul class="nav-list"><li><a href="/" target="_blank" rel="noopener noreferrer">Home</a></li><li><a href="/about" target="_blank" rel="noopener noreferrer">About</a></li><li><a href="/contact" target="_blank" rel="noopener noreferrer">Contact</a></li></ul></nav>'
  const expectedArray = [
    { childCount: 1, className: 'navbar', type: VirtualDomElements.Nav },
    { childCount: 3, className: 'nav-list', type: VirtualDomElements.Ul },
    { childCount: 1, type: VirtualDomElements.Li },
    { childCount: 1, href: '/', rel: 'noopener noreferrer', target: '_blank', type: VirtualDomElements.A },
    { childCount: 0, text: 'Home', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Li },
    { childCount: 1, href: '/about', rel: 'noopener noreferrer', target: '_blank', type: VirtualDomElements.A },
    { childCount: 0, text: 'About', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Li },
    { childCount: 1, href: '/contact', rel: 'noopener noreferrer', target: '_blank', type: VirtualDomElements.A },
    { childCount: 0, text: 'Contact', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, ['class', 'href', 'target', 'rel'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should parse article with metadata', () => {
  const html =
    '<article class="post" data-id="123"><header><h1>Article Title</h1><time>2024-01-15</time></header><main><p>Article content goes here.</p></main></article>'
  const expectedArray = [
    { childCount: 2, className: 'post', 'data-id': '123', type: VirtualDomElements.Article },
    { childCount: 2, type: VirtualDomElements.Header },
    { childCount: 1, type: VirtualDomElements.H1 },
    { childCount: 0, text: 'Article Title', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Time },
    { childCount: 0, text: '2024-01-15', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Div },
    { childCount: 1, type: VirtualDomElements.P },
    { childCount: 0, text: 'Article content goes here.', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, ['class', 'data-id'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle void elements correctly', () => {
  const testCases: Array<[string, number]> = [
    ['<area>', VirtualDomElements.Div],
    ['<base>', VirtualDomElements.Div],
    ['<br>', VirtualDomElements.Br],
    ['<col>', VirtualDomElements.Div],
    ['<embed>', VirtualDomElements.Div],
    ['<hr>', VirtualDomElements.Hr],
    ['<img>', VirtualDomElements.Img],
    ['<input>', VirtualDomElements.Input],
    ['<param>', VirtualDomElements.Div],
    ['<source>', VirtualDomElements.Div],
    ['<track>', VirtualDomElements.Div],
    ['<wbr>', VirtualDomElements.Div],
  ]
  for (const [elem, expectedType] of testCases) {
    const result = parseHtmlDom(elem, [])
    const expectedArray = [{ childCount: 0, type: expectedType }]
    expect(result).toStrictEqual(expectedArray)
  }

  // meta tag is now skipped
  const metaResult = parseHtmlDom('<meta>', [])
  expect(metaResult).toStrictEqual([])
})

test('parseHtml should handle semantic HTML5 elements', () => {
  const html = '<article><header><h1>Topic</h1></header><section>Content</section><aside>Related</aside><footer>Meta</footer></article>'
  const expectedArray = [
    { childCount: 4, type: VirtualDomElements.Article },
    { childCount: 1, type: VirtualDomElements.Header },
    { childCount: 1, type: VirtualDomElements.H1 },
    { childCount: 0, text: 'Topic', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Section },
    { childCount: 0, text: 'Content', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Aside },
    { childCount: 0, text: 'Related', type: VirtualDomElements.Text },
    { childCount: 1, type: VirtualDomElements.Footer },
    { childCount: 0, text: 'Meta', type: VirtualDomElements.Text },
  ]
  const result = parseHtmlDom(html, [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle very long attribute values', () => {
  const longValue = 'x'.repeat(1000)
  const expectedArray = [{ childCount: 0, 'data-long': longValue, type: VirtualDomElements.Div }]
  const result = parseHtmlDom(`<div data-long="${longValue}"></div>`, ['data-long'])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle many siblings', () => {
  let html = ''
  const expectedArray = []
  for (let i = 0; i < 100; i++) {
    html += `<div>Item ${i}</div>`
    expectedArray.push({ childCount: 1, type: VirtualDomElements.Div })
    expectedArray.push({ childCount: 0, text: `Item ${i}`, type: VirtualDomElements.Text })
  }
  const result = parseHtmlDom(html, [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle deeply nested structure', () => {
  let html = '<div>'
  const expectedArrayItems: VirtualDomNode[] = [{ childCount: 1, type: VirtualDomElements.Div }]
  for (let i = 0; i < 50; i++) {
    html += '<div>'
    expectedArrayItems.push({ childCount: 1, type: VirtualDomElements.Div })
  }
  html += 'Deep'
  expectedArrayItems.push({ childCount: 0, text: 'Deep', type: VirtualDomElements.Text })
  for (let i = 0; i < 50; i++) {
    html += '</div>'
  }
  html += '</div>'
  const result = parseHtmlDom(html, [])
  expect(result).toStrictEqual(expectedArrayItems)
})

// Tests for skipped tags (html, head, meta, title)

test('parseHtml should skip head tag but process children', () => {
  // style tag is captured as CSS and not rendered, so head/style produce no DOM output
  const expectedArray: unknown[] = []
  const result = parseHtmlDom('<head><style></style></head>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should skip head tag and process style inside', () => {
  // style tag is captured as CSS and not rendered, only div with Body renders
  const expectedArray = [{ childCount: 1, type: VirtualDomElements.Div }, text('Body')]
  const result = parseHtmlDom('<head><style></style></head><div>Body</div>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should skip html and head tags with style and body', () => {
  // style is captured as CSS and the body is represented by a virtual div with a Body class
  const expectedArray = [{ childCount: 1, className: 'Body', type: VirtualDomElements.Div }, text('Hello')]
  const result = parseHtmlDom('<html><head><style></style></head><body>Hello</body></html>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should return a decoded, normalized title without rendering it', () => {
  const result = parseHtml('<title>  &lt;my &amp; favorite&gt;  </title><div>Content</div>')
  expect(result.title).toBe('<my & favorite>')
  expect(result.dom).toStrictEqual([{ childCount: 1, type: VirtualDomElements.Div }, text('Content')])
})

test('parseHtml should return an empty title when it is missing or empty', () => {
  expect(parseHtml('<div>Content</div>').title).toBe('')
  expect(parseHtml('<title>  </title><div>Content</div>').title).toBe('')
})

test('parseHtml should handle multiple meta tags', () => {
  const expectedArray = [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')]
  const result = parseHtmlDom('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><div>Content</div>', [
    'charset',
    'name',
    'content',
  ])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should handle DOCTYPE with html and head tags', () => {
  // style is captured as CSS and not rendered, only div with Content renders
  const expectedArray = [{ childCount: 1, type: VirtualDomElements.Div }, text('Content')]
  const result = parseHtmlDom('<!DOCTYPE html><html><head><style></style></head><div>Content</div></html>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should capture script in head as js content', () => {
  // script tag content is now captured as JavaScript, not rendered as DOM
  const expectedArray: unknown[] = []
  const result = parseHtmlDom('<head><script></script></head>', [])
  expect(result).toStrictEqual(expectedArray)
})

test('parseHtml should capture stylesheet links and skip rendering link tags', () => {
  const html = '<head><link rel="stylesheet" href="./app.css"></head><div>Content</div>'
  const result = parseHtml(html)

  expect(result.stylesheets).toStrictEqual(['./app.css'])
  expect(result.styleSheets).toStrictEqual([{ href: './app.css', type: 'link' }])
  expect(result.dom).toStrictEqual([{ childCount: 1, type: VirtualDomElements.Div }, text('Content')])
})

test('parseHtml should ignore non-stylesheet links', () => {
  const html = '<head><link rel="icon" href="./favicon.ico"></head><div>Content</div>'
  const result = parseHtml(html)

  expect(result.stylesheets).toStrictEqual([])
  expect(result.dom).toStrictEqual([{ childCount: 1, type: VirtualDomElements.Div }, text('Content')])
})

test('parseHtml should capture styles and links in source order', () => {
  const html = '<head><style>#a{color:blue;}</style><link rel="stylesheet" href="./app.css"><style>#a{color:green;}</style></head>'
  const result = parseHtml(html)

  expect(result.styleSheets).toStrictEqual([
    { content: '#a{color:blue;}', type: 'style' },
    { href: './app.css', type: 'link' },
    { content: '#a{color:green;}', type: 'style' },
  ])
  expect(result.css).toStrictEqual(['#a{color:blue;}', '#a{color:green;}'])
  expect(result.stylesheets).toStrictEqual(['./app.css'])
})
