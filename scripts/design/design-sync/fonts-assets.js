// Shared guest UI face paths for Design Sync (Plus Jakarta Sans, Sawyer 2026-12-03)
// and the live --g-* palette rule from guest-fonts.css, which guest.css reads.
const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.join(__dirname, "../../../src/css/guest-fonts.css"), "utf8");
const paletteCss = (source.match(/\.guest-site,\.guest-shell\{[^}]*\}/) || [""])[0];
if (!paletteCss.includes("--g-accent:")) throw new Error("guest-fonts.css no longer declares the --g-* palette; design-sync needs it");

module.exports = {
  paletteCss,
  family: "Plus Jakarta Sans",
  faceCss:
    "@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:400 800;font-display:swap;src:url('fonts/pjs-latin-153fc85b7029.woff2') format('woff2');}",
  woff2Src: "src/assets/fonts/guest/pjs-latin-153fc85b7029.woff2",
  woff2Dest: "waterline/fonts/pjs-latin-153fc85b7029.woff2",
  oflSrc: "src/assets/fonts/guest/OFL-plus-jakarta-sans.txt",
  oflDest: "waterline/fonts/OFL-plus-jakarta-sans.txt",
};
