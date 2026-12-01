# Site architecture

Start with the [flow-to-source and test map](../status/current-state.md#code-map) for a single change. Use the [state machines](state-machines.md) for transition order and failure recovery. This map shows where those flows meet and which part to change first.

```mermaid
flowchart TD
  ops[Optional Ops-format projection file] -.-> catalog[Eleventy property data]
  truth[Curated property JSON] --> catalog
  truth --> ids[Booking listing identities]
  ids --> calendar[Availability endpoint]
  ids --> tracking[Generated tracking script]
  provider[Public booking calendar] --> calendar
  provider --> catalog
  catalog --> render[Eleventy layouts and pages]
  editorial[Guide, stay and owner sources] --> render
  render --> browser[Static site and browser modules]
  tracking --> browser
  browser --> calendar
  browser --> checkout[Hosted listing or checkout]
  browser --> guest[Guest capture]
  browser --> forms[Netlify Forms]
  forms --> owner[Owner intake and delivery]
  guest --> blobs[Netlify Blobs]
  owner --> blobs
  guest --> marketing[Mailchimp]
  owner --> mail[Transactional mail]
  browser --> ga[GA4]
  blobs --> metrics[Protected receipt endpoints]
  metrics --> analytics[Analytics and Ops consumers]
```

## Business and state ownership

| Change | Authority and public interface | State, change boundary and verification |
| --- | --- | --- |
| Home identity, capacity, amenities | `src/_data/properties-fallback.json` and `properties.js` project approved facts for templates. `scripts/booking/listing-catalog.js` supplies ordered booking IDs. | The Site owns its curated seed. A configured file may supply an Ops-format projection. Its producer is unverified. The Eleventy loader overlays allowed fields and memoizes its promise for the process. Change facts at the seed and use `property:truth:check` for derived surfaces. |
| Stay availability | `netlify/functions/booking-availability.js` accepts arrival and departure. `scripts/booking/stay-availability.js` owns coverage, restrictions and reason codes. `scripts/cache/booking-engine-calendar.js` translates the provider response. | In-process calendar cache has a three-minute lifetime and a version guard against older in-flight loads. An incomplete calendar produces an unavailable response. The build's suggested openings use their own freshness and price-summary contract. Verify with the availability and cache suites. |
| Trip selection, shortlist, booking handoff | `src/assets/js/conversion-tracking.js`, `catalog.js`, `guest.js` and `trip-sheet.js` bind the guest flow. URL parameters and browser storage carry trip and tracking state. | The browser owns selection and handoff lineage. Hosted checkout owns price, terms and reservation. Preserve URL and event consumers, script order, and DOM attributes. Trip-continuity, booking-handoff and browser journey tests exercise these seams. |
| Layout, visual language and assets | `DESIGN.md`, `src/css/`, `src/_includes/layouts/` and `partials/` own the shared shell and page families. `eleventy.config.js` registers filters, transforms and asset passthrough. | Eleventy renders `src/` into `_site/`. Browser modules also communicate via globals, DOM events and attributes. Some standalone HTML pages include shared partials directly. Design fixtures and experiments under `docs/` are a separate dependency surface. |
| Guide and stay content, routes and schema | Guide sources and their front matter, `seoPages.json`, `staysPages.js`, `stayFacts.js`, `src/_redirects`, sitemap and layout schema. The brief and portfolio name the canonical page. | Schema, links and tracking are outputs with external consumers. Use `verify:links`, `verify:jsonld` and recovery checks. GSC measurements, business interpretation and public copy each have different owners. |
| Owner inquiry and proof | Public claims read `ownerProofAssets.json` and `ownerOperatorProofAssets.json`. The form contract carries first-touch, self-reported source and submission identity to the submission handler. | Netlify Forms owns submission intake. The owner contacts, metrics, abuse and delivery modules own distinct blob records. Preserve delivery keys, per-leg states, conditional writes, proof-label authorization, and the webhooks' compatibility entry points. |
| Guest capture and retries | `guest-email-capture.js` and the scheduled retry handler use guest metrics, rejection screening and delivery state. | Mailchimp owns its audience. Blob state owns retry claims and ambiguous-outcome handling. The schedule is in `netlify.toml`. Test with injected stores and fake providers. The owner workflow has different retry and consent semantics. |
| Measurement and observability | Browser events, owner/guest metrics readers, rejection counters and proof-label handlers. The event and receipt contracts are consumed by Analytics, Hub and Ops. | Preserve receipt keys, restricted access, aggregate/individual distinctions, and privacy filtering. Existing unit, recovery and event smoke checks cover different layers. [Cross-repo contracts](../plans/2026-06-12-v1-implementation-handoff.md) |
| Configuration and authorization | `.nvmrc` pins the toolchain, `package.json` the commands, `netlify.toml` and `_headers` the deploy and response policies. Runtime environment names belong to their consuming modules. | Inputs include the optional safe projection, browser-fixture switches and per-provider configuration. Secret values stay with the provider. Auth, webhook verification and write eligibility are checked at the function entry points. |
| Build, tests and release | `scripts/enforcement/build-site.js` coordinates build steps. `verify-release.js` orchestrates source, unit, build, rendered-output and lint checks. `tests/visual/` and `tests/e2e/` cover browser behavior. | Build artifacts and worktree locks are local. GitHub Actions controls source checks and the daily production fast-forward. Netlify builds the production revision. `scripts/recovery/` owns deploy smoke entry points used outside this repo. |
| Supporting tools and experiments | `scripts/seo/`, `owner-intelligence/`, `evals/`, `perf/`, `design/`, `fonts/` and `mcp/` contain their respective CLI adapters and fixtures. `.agents/` and `plugins/` include shared skills and distributable copies. | CLI output, evidence, approved briefs and experimental designs have separate lifecycles. Existing plugin divergence checks cover published skill copies. `images/` and `src/assets/` hold media consumed by pages, with their own production and study assets. |

## Working across modules

For a change to one home, start at the catalog, then follow derived cards, availability and tracking. For a change to an intake field, trace the form, handler and receipt consumer together. For a shell change, match each layout family and its standalone callers. Assign separate work by source ownership, and order changes that touch the same contract or generated artifact.

See [decisions](../adr/) for the choices made during this refactor and [progress and task pool](refactoring-progress.md) for the remaining work.

## Technology and dependency inventory

Run `node scripts/enforcement/architecture-graph.js > /tmp/site-graph.json` from a checkout with the locked dev dependencies. Write the output outside the repository for a one-off inventory. The JSON includes the complete tracked path inventory and maps source paths to direct local dependencies, package or built-in imports, and computed, unresolved or unparsed inputs. Literal sibling Python imports and script references in shell entry points are included. Named npm commands and GitHub workflow steps point to the scripts they use. Start at any entry point and follow the paths. The cycle check runs in the normal Node test suite.

The scan covers tracked JavaScript and TypeScript, Nunjucks templates, HTML and CSS source. Its composition edges include literal layout, partial, stylesheet and browser-script references, plus named Seascape browser globals. It does not execute the application. Eleventy global data injection, computed includes, inline handlers, redirects, shell expansion, Python utilities, workflow conditions and provider calls also connect modules. For example, the beaches guide sets the chooser partial that the planning layout includes at render time. The flow table explains those runtime and deployment edges. For a particular shell or function contract, follow the source and its normal-entry-point test.

| Surface | Technical choices and reason to retain them |
| --- | --- |
| Rendering | Node at the version in `.nvmrc`, Eleventy and Nunjucks, static HTML, CSS and small browser scripts. Templates, standalone guide HTML and old design studies have different publication and layout contracts. |
| Application data | Curated JSON, Eleventy JS data providers, an optional Ops file projection, public calendar reads and HTTP JSON functions. The fallback file remains usable when a provider is unavailable. |
| State and I/O | Browser DOM, URL and storage for guest intent. Ephemeral process caches for read acceleration. Blob records for delivery, deduplication and receipt history. A local cache cannot take ownership of a delivery claim. |
| Toolchain | Node CLI and built-in test runner, browser and accessibility checks through Playwright/axe, end-to-end flows, Lighthouse budgets, a few Python asset tools, Git hooks, GitHub Actions and Netlify. Entry points and generated artifacts have independent consumers. |
