// Match the local fallback's advance and vertical metrics to each committed
// web font. The current guest typeface retains its approved swap policy.
const fs = require('node:fs');
const path = require('node:path');
const { metrics } = require('./fallbacks.json');
const families = [...new Set(metrics.map(row => row.family))];
const alias = family => `${family} Metric Fallback`;
// Keep characters outside the guest font (for example the right-arrow glyph)
// on the original system fallback even when the metric face is available.
const guestFontCss = fs.readFileSync(path.join(__dirname, '../../src/css/guest-fonts.css'), 'utf8');
const guestFace = guestFontCss.match(/@font-face\s*\{[^}]*font-family:\s*['"]Plus Jakarta Sans['"][^}]*\}/i)?.[0];
const guestRange = guestFace?.match(/unicode-range\s*:[^;}]+/i)?.[0];
const declarations = metrics.map(row => {
  const localSources = row.local.map(name => `local('${name}')`).join(',');
  const range = row.family === 'Plus Jakarta Sans' && guestRange ? `;${guestRange}` : '';
  return `@font-face{font-family:'${alias(row.family)}';src:${localSources};font-style:normal;font-weight:${row.weight};size-adjust:${row.sizeAdjust}%;ascent-override:${row.ascent}%;descent-override:${row.descent}%;line-gap-override:${row.lineGap}%${range}}`;
}).join('');

function rewriteFontFamilies(css) {
  css = css.replace(/@font-face\s*\{[^}]*\}/gi, face =>
    /url\([^)]*\/assets\/fonts\//.test(face) && !/font-family\s*:\s*['\x22]?Plus Jakarta Sans\b/i.test(face)
      ? face.replace(/font-display\s*:\s*(?:swap|block|fallback|auto)/gi, 'font-display:optional')
      : face);
  for (const family of families) {
    const pattern = new RegExp(`(["']?)${family}\\1\\s*,(?!\\s*["']?${alias(family)})`, 'g');
    css = css.replace(pattern, match => `${match}'${alias(family)}',`);
  }
  return css;
}

function fontFallbacks(content, outputPath) {
  if (!outputPath?.endsWith('.html')) return content;
  content = content.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_, attrs, css) => `<style${attrs}>${rewriteFontFamilies(css)}</style>`);
  return content.replace(/<\/head>/i, `<style data-font-fallbacks>${declarations}</style></head>`);
}

function writeFontFallbacks(root) {
  const walk = dir => {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, item.name);
      if (item.isDirectory()) walk(file);
      else if (item.name.endsWith('.css')) {
        const original = fs.readFileSync(file, 'utf8');
        const updated = rewriteFontFamilies(original);
        if (updated !== original) fs.writeFileSync(file, updated);
      }
    }
  };
  walk(path.join(root, '_site', 'css'));
}

module.exports = { fontFallbacks, rewriteFontFamilies, writeFontFallbacks };
