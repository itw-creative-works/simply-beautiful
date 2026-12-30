/**
 * Test suite for simply-beautiful.
 *
 * Runs against the built bundle in dist/ (produced by `npm run prepare`), which
 * is what consumers actually load via the npm module and the CDN.
 */

const assert = require('assert');
const pkg = require('../package.json');

const beautify = require('../dist/index.js');

describe(`${pkg.name}`, () => {

  describe('exports', () => {

    it('exposes a beautifier for every supported language', () => {
      assert.deepStrictEqual(Object.keys(beautify).sort(), ['css', 'html', 'javascript', 'js', 'json']);
    });

    it('exposes javascript and json as aliases of js', () => {
      assert.strictEqual(beautify.javascript, beautify.js);
      assert.strictEqual(beautify.json, beautify.js);
    });

  });

  describe('.html()', () => {

    it('indents nested tags with 4 spaces by default', () => {
      assert.strictEqual(
        beautify.html('<div><p>hi</p></div>'),
        '<div>\n    <p>hi</p>\n</div>'
      );
    });

    it('honors indent_size', () => {
      assert.strictEqual(
        beautify.html('<div><div><p>hi</p></div></div>', { indent_size: 2 }),
        '<div>\n  <div>\n    <p>hi</p>\n  </div>\n</div>'
      );
    });

    it('leaves already-beautified html unchanged', () => {
      const once = beautify.html('<div><p>hi</p></div>');

      assert.strictEqual(beautify.html(once), once);
    });

    it('preserves one space between adjacent inline tags and keeps the paragraph together', () => {
      const input = '<p><strong>strong</strong> <em>em</em></p>';

      assert.strictEqual(beautify.html(input), input);
      assert.strictEqual(beautify.html(beautify.html(input)), input);
    });

    it('does not add missing separators or duplicate a shared whitespace gap', () => {
      const cases = [
        ['<p><strong>A</strong><em>B</em></p>', '<p><strong>A</strong><em>B</em></p>'],
        ['<p><strong>A</strong>  <em>B</em></p>', '<p><strong>A</strong> <em>B</em></p>'],
        ['<p><strong>A</strong> <em>B</em><span>C</span></p>', '<p><strong>A</strong> <em>B</em><span>C</span></p>']
      ];

      cases.forEach(([input, expected]) => {
        const once = beautify.html(input);

        assert.strictEqual(once, expected);
        assert.strictEqual(beautify.html(once), expected);
      });
    });

    it('keeps ordinary text boundaries and inline-only paragraphs', () => {
      const cases = [
        '<p>Hello <strong>world</strong> friend</p>',
        '<p><em>text</em></p>',
        '<p><strong>one</strong> word</p>',
        '<p>one <strong>word</strong></p>'
      ];

      cases.forEach((html) => {
        assert.strictEqual(beautify.html(html), html);
        assert.strictEqual(beautify.html(beautify.html(html)), html);
      });

      const nested = '<div><p><strong>A</strong> <em>B</em></p></div>';
      const expected = '<div>\n    <p><strong>A</strong> <em>B</em></p>\n</div>';
      assert.strictEqual(beautify.html(nested), expected);
      assert.strictEqual(beautify.html(expected), expected);
    });

    it('preserves a separator for configured unformatted mark elements', () => {
      const input = '<p><mark>A</mark> <mark>B</mark></p>';
      const options = { unformatted: ['mark'] };

      assert.strictEqual(beautify.html(input, options), input);
      assert.strictEqual(beautify.html(beautify.html(input, options), options), input);
    });

    it('leaves unformatted block content and ordinary structural layout unchanged', () => {
      assert.strictEqual(
        beautify.html('<div><pre>  A\n B</pre>\n<pre>C</pre></div>'),
        '<div><pre>  A\n B</pre>\n\n<pre>C</pre>\n</div>'
      );
      assert.strictEqual(
        beautify.html('<div><p>hello</p><span>tail</span></div>'),
        '<div>\n    <p>hello</p><span>tail</span>\n</div>'
      );
      assert.strictEqual(
        beautify.html('<p><x-note>note</x-note><span>tail</span></p>', { unformatted: ['x-note', 'span'] }),
        '<p>\n    <x-note>note</x-note><span>tail</span>\n</p>'
      );
    });

  });

  describe('.css()', () => {

    it('puts each declaration on its own indented line', () => {
      assert.strictEqual(
        beautify.css('p { color: red; text-align: center; }', { indent_size: 2 }),
        'p {\n  color: red;\n  text-align: center;\n}'
      );
    });

    it('leaves already-beautified css unchanged', () => {
      const once = beautify.css('p{color:red}');

      assert.strictEqual(beautify.css(once), once);
    });

  });

  describe('.js()', () => {

    it('expands a collapsed function body', () => {
      assert.strictEqual(
        beautify.js('function test(){var a=1;return a;}', { indent_size: 2 }),
        'function test() {\n  var a = 1;\n  return a;\n}'
      );
    });

    it('adds a space before conditionals by default', () => {
      assert.strictEqual(
        beautify.js('function t(){if(a){return 1}}'),
        'function t() {\n    if (a) {\n        return 1\n    }\n}'
      );
    });

    it('leaves already-beautified js unchanged', () => {
      const once = beautify.js('function t(){if(a){return 1}}');

      assert.strictEqual(beautify.js(once), once);
    });

  });

  describe('.json()', () => {

    it('expands nested objects', () => {
      assert.strictEqual(
        beautify.json('{"top":{"bottom":69}}', { indent_size: 2 }),
        '{\n  "top": {\n    "bottom": 69\n  }\n}'
      );
    });

  });

});
