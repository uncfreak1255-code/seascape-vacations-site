"use strict";

/**
 * Self-contained preview/*.html cards for the Design System pane.
 * Guest CSS reads the --g-* palette that guest-fonts.css declares, so each card
 * head carries that live rule and ships the Plus Jakarta @font-face. Without it
 * var(--g-accent) is empty and a primary button renders white on white.
 */
const guestUiFont = require("./fonts-assets");

module.exports = function makePreviewCard({ write, cards, fontFace, chromeCss }) {
  return function card({ file, group, name, subtitle, viewport, css = [], bodyClass = "guest-site", body, title, eyebrow, note }) {
    const [w, h] = viewport;
    const head = `<!DOCTYPE html>
<!-- @dsCard group="${group}" name="${name}" subtitle="${subtitle}" viewport="${w}x${h}" -->
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}</title>
<style>
${fontFace("../waterline/fonts/")}
${guestUiFont.faceCss.replace("url('fonts/", "url('../waterline/fonts/")}
${guestUiFont.paletteCss}
.guest-site,.guest-shell{--g-sans:"${guestUiFont.family}",system-ui,sans-serif}
${css.join("\n")}
${chromeCss}
</style>
</head>
<body class="${bodyClass}" data-guest-version="design-sync">`;
    const chrome = title
      ? `<div class="ds-doc"><p class="ds-eyebrow">${eyebrow || group}</p><h2 class="ds-title">${title}</h2>${note ? `<p class="ds-note">${note}</p>` : ""}${body}</div>`
      : body;
    write(`preview/${file}`, `${head}\n${chrome}\n</body></html>\n`);
    cards.push({ path: `preview/${file}`, group, name, subtitle, viewport: `${w}x${h}` });
  };
};
