const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '../..');
const dimensions = new Map();

async function imageDimensions(content, outputPath) {
  if (!outputPath?.endsWith('.html')) return content;
  const parts = content.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<!--[\s\S]*?-->)/gi);
  for (let index = 0; index < parts.length; index += 2) {
    const tags = [...new Set(parts[index].match(/<img\b[^>]*>/gi) || [])];
    for (const tag of tags) {
    if (/\swidth\s*=/i.test(tag) && /\sheight\s*=/i.test(tag)) continue;
    const src = tag.match(/\ssrc\s*=\s*["'](\/(?:images|assets)\/[^"'?]+)(?:\?[^"']*)?["']/i)?.[1];
    if (!src || src.includes('..')) continue;
    const file = [path.join(root, src.slice(1)), path.join(root, 'src', src.slice(1))].find(candidate => fs.existsSync(candidate));
    if (!file) continue;
    if (!dimensions.has(file)) dimensions.set(file, sharp(file).metadata());
    const { width, height } = await dimensions.get(file);
    if (!width || !height) continue;
    const declaredWidth = Number(tag.match(/\swidth\s*=\s*["']?(\d+)/i)?.[1]);
    const declaredHeight = Number(tag.match(/\sheight\s*=\s*["']?(\d+)/i)?.[1]);
    if ((/\swidth\s*=/i.test(tag) && !declaredWidth) || (/\sheight\s*=/i.test(tag) && !declaredHeight)) continue;
    const w = declaredWidth || (declaredHeight ? Math.round(declaredHeight * width / height) : width);
    const h = declaredHeight || (declaredWidth ? Math.round(declaredWidth * height / width) : height);
    const updated = tag.replace(/\s*\/?\s*>$/, `${declaredWidth ? '' : ` width="${w}"`}${declaredHeight ? '' : ` height="${h}"`}>`);
    parts[index] = parts[index].replaceAll(tag, updated);
    }
  }
  return parts.join('');
}

module.exports = { imageDimensions };
