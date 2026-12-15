# Source Of Truth

- Editable source: `src/`, `src/_data/`, `eleventy.config.js`, `package.json`, `netlify.toml`
- Sitemap source: `src/sitemap.njk`
- Generated output: `_site/`
- Built sitemap output: `_site/sitemap.xml`
- Build command: `npm run build`
- Publish directory: `_site`
- Removed legacy deploy path: `DEPLOY THIS FOLDER TO NETLIFY/` must stay absent. Root leftover HTML (`index.html`, leftover `stays/`, leftover `property-management/`) is also deleted; production builds from `src/` only. The forbidden-path lint stays.
- Public property/stay browsing source: `src/_data/properties.js`
- Pool-heat rate, cap and wording for every public surface: `src/_data/poolHeatPolicy.json`, composed into named passages by `src/_data/poolHeat.js`. Stay entries use `{pool-heat:<name>}` tokens, templates use `poolHeat.<name>`, and `npm run property:truth:regen` writes the six exact-home `guestFacts.poolHeat` fields in `properties-fallback.json` and the heated-pool answer in `src/llms.txt`; `property:truth:check` rejects drift. The build rejects a heat price typed into a stay entry, and `scripts/enforcement/pool-heat-claims.test.js` scans every built file. All other property facts and both free-heat policies remain owned by the fallback catalog.
- Public pages must not fetch Hostaway, Netlify functions, or PMS APIs at render time
- Direct booking widgets and booking-engine handoff are allowed only on intentional booking surfaces
- Never hand-edit generated output before deploy
- Root `sitemap.xml` is not authoritative source
