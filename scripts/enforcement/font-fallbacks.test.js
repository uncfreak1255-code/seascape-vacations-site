const test = require('node:test');
const assert = require('node:assert/strict');
const { fontFallbacks, rewriteFontFamilies } = require('../fonts/fallbacks');

test('font handling leaves prose, scripts and non-HTML outputs intact', () => {
  const html = '<head><style>h1{font:600 32px Inter,sans-serif}</style></head><p>Inter, Poppins, Instrument Serif, Playfair Display</p><script>const label="Inter,sans-serif";</script>';
  const result = fontFallbacks(html, 'page.html');
  assert.ok(result.includes('<p>Inter, Poppins, Instrument Serif, Playfair Display</p>'));
  assert.ok(result.includes('<script>const label="Inter,sans-serif";</script>'));
  assert.ok(result.includes("Inter,'Inter Metric Fallback',sans-serif"));
  assert.equal(fontFallbacks(html, 'sitemap.xml'), html);
});

test('committed web fonts cannot swap late; fallback expansion is repeatable', () => {
  const css = "@font-face{font-family:Inter;src:url('/assets/fonts/guest/inter.woff2');font-display:swap}p{font-family:Inter,system-ui,sans-serif}";
  const once = rewriteFontFamilies(css);
  assert.ok(once.includes('font-display:optional'));
  assert.equal(rewriteFontFamilies(once), once);
  const current = css.replaceAll('Inter', '"Plus Jakarta Sans"');
  const currentResult = rewriteFontFamilies(current);
  assert.ok(currentResult.includes('font-display:swap'));
  assert.ok(currentResult.includes("'Plus Jakarta Sans Metric Fallback'"));
  const faces = fontFallbacks('<head></head>', 'page.html').match(/@font-face\{font-family:'Plus Jakarta Sans Metric Fallback'[^}]+/g);
  assert.equal(faces.length, 2);
  assert.ok(faces.every(face => face.includes('unicode-range:')), 'System glyphs outside the shipped font retain their original fallback.');
  assert.ok(once.includes('@font-face{font-family:Inter;'), 'A font-face family descriptor is not a font stack.');
});
