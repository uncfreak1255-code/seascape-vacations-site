# Site architecture work and task pool

Starting revision `534c5614`, 2026-12-01. The normal build wrote 173 pages and verified all eight catalog destinations. The six existing catalog, projection, availability and property-truth suites passed 84 tests before changes.

| Work | Evidence and disposition |
| --- | --- |
| Catalog and availability identity | Eight ordered pairs were duplicated. The availability response and build now derive from the same projection. A synthetic ID change failed on base and passed after migration. The build helper retains its tested zero-argument, fresh-file interface. See [the decision](../adr/0001-catalog-owned-listing-identity.md). |
| Projection settings and freshness | The cache validator and Eleventy data loader share the projection path and freshness rule. See the calendar round below. |
| Legacy Hostaway normalizers | Removed the raw-sync listing mapper after tracing its last production caller to the retired functions in `2a3e2975`. The only remaining Site caller was a bathroom invariant. It now checks the older field names against the supported migration-diff adapter; the existing adapter test covers newer field names. The rollback CLI and snapshot format remain covered by the producer suite. |
| Module dependencies | The [architecture map](site.md) links the module graph, flow and state owners. The unit suite checks for cycles and build-only dependencies reachable from deployed functions. |
| External delivery | Guest retry, owner confirmation, proof labels and metrics have different effects and persistence contracts. Inspect the state owners before considering any shared writer. |

## Calendar and projection round

The date controls and Hostaway field rules for selected stays and suggested openings had drifted into two files. Both now use the booking calendar-day module for strict dates, UTC day arithmetic and provider flags. The live endpoint and card renderer share the New York business date. The build hydrator still requests its existing UTC start date. Suggested openings retain provider-row normalization and price summaries. Selected-stay answers retain their stricter status, complete-coverage requirement and reason codes.

The data loader owns the safe projection path and the availability normalizer owns its freshness calculation. The build validator keeps each diagnostic. A differential run over 215 results covered malformed dates, leap days, string flags, freshness boundaries and the normalized live catalog shape. The before/after JSON matched byte for byte. The paired cross-consumer deadline assertion runs in the unit suite.

## Release verification round

The built entity-schema check owned its own route list and parser. It omitted the Bradenton vs Sarasota guide, which the live smoke already requires. A synthetic built site with only that guide's organization schema removed passed the old local check. The new check rejects it and accepts the healthy control. The local and live checks now exercise the same 19-route contract.

Four release, search, design and push callers now share Git change discovery. The release gate still rejects an empty range; callers that explicitly allow an empty selection still receive one. The separate brief CLI also reads untracked briefs and trims each path. The content-voice checker combines committed, staged and unstaged paths. Their selection rules differ.

Link, schema, recovery and internal-link checks use the existing rendered-route module to enumerate built pages. Raw JSON validation gets the exact script bytes; route inspection keeps its trimmed blocks. Asset tests include upper-case extensions and shell checks exclude symlinks, so those inventories keep their own selection rules.

## Remaining candidates and differences to preserve

A scan of top-level JavaScript functions outside tests and design studies found these additional matching bodies. Source resemblance alone cannot establish that two callers have the same contract.

| Candidate | Disposition and evidence needed for the next change |
| --- | --- |
| Git diff discovery in pre-push, release, search and Figma checks | Completed for the four release callers. The separate brief CLI also reads untracked paths and trims each line; the content-voice check combines three inventories. Their error and selection policies remain separate. |
| Form submission envelopes and stored JSON decoding | Matching bodies in guest metrics, owner metrics, contacts and intake. Stored contact history, metrics snapshots and malformed-body recovery have different failure consequences. Before sharing a decoder, exercise raw and wrapped payloads and legacy stored records at every consuming handler with fake stores. |
| Blob store resolution, bearer token decoding and proof labels | Guest create/relabel and owner intake/relabel share some setup. Store names, fallback credentials, write eligibility and idempotent delivery belong to different contracts. Any migration needs an exact write-boundary spec and independent review. |
| Normalizing strings in auth, contact and mail paths | The same trim expression serves secret handling, user input and provider content. A common sanitization policy would couple unrelated changes. |
| Browser runner child processes, hooks, SEO markdown escaping | Matching short helpers in visual runner/proof capture, hook installer/pre-push and SEO reports. Each pair is local to one tool. Share only when the behavior must evolve together. |
| Hostaway image URLs | The provider import, catalog and `imgProxy` filter now share the CDN rendition builder in `scripts/cache/hostaway-images.js`. An independent baseline captured 486 outputs across all three entry points. Preserve their different empty values, width and quality defaults, URL recognition and query retention. |
| HTML discovery and schema parsing | The four same-semantics built-output callers now share discovery. Case-insensitive asset scans and regular-file-only shell scans have separate contracts. The live schema smoke accepts script attributes before type and skips empty blocks; release validation reports empty JSON as a failure. |
| Required homes in the safe projection | The optional file validator explicitly tests seven projected homes. All eight participate in public availability. The eighth-home release covered catalog discovery and availability reads. The [onboarding record](../briefs/2026-10-07-coastal-stay-onboarding.md) and a search of Ops source at `267ddb7b` identified no configured writer. A stronger producer requirement needs an identified consumer and producer contract. |
| UI and browser state | Existing shell and guide migrations have visible consequences, ongoing work and visual review gates. The guest trip, tracking and checkout link share query fields; the browser suites establish compatibility. A new client state framework or site-wide layout migration needs a separate design decision. |
| Build-time stay facts | `src/_data/stayFacts.js` imports the stay-number baseline and home-count checks under `scripts/enforcement/`. The render path uses those checks to stop unsupported claims before output. Moving them to a lint-only stage would weaken that behavior. |

## Dependency check

The initial task branch inventory covered 2,116 tracked paths after the migrations. The scanner recorded 756 source or command entries and 1,272 local edges. It reported computed references in 33 files, no unresolved literal imports and no parse failures. The recorded graph had no cycle. These figures describe this revision; regenerate the graph after a source change.

A fixture first exposed a macOS path-alias bug: the scanner missed a deliberate transitive cycle when the temporary checkout had two filesystem names. Resolving the checkout root to its real path made the test reject the cycle and accept a shared leaf. The graph's parser was already locked in the Eleventy development dependency tree; declaring it directly changed two manifest lines and added no installed package.

## Review and verification

The full release passed 1,708 tests at `6790f09f`. A separate observed build recorded 314 unique Nunjucks template loads. One supplied an extra edge beyond the static inventory: the planning layout loaded the Anna Maria Island beaches chooser selected by front matter. The combined graph had no cycle. Injecting the reverse edge into a copy of the graph correctly detected a two-template cycle. This observation covers the fixture-backed build.

The locked accessibility suite passed 54 cases and reproduced 18 known contrast failures across eight property pages and the Sarasota owner landing page, on desktop and phone. Two local treatments passed targeted contrast scans on both viewports. The [rendered decision](https://github.com/uncfreak1255-code/agent-issues/issues/166) records the options and recommendation. The [architecture PR](https://github.com/uncfreak1255-code/seascape-vacations-site/pull/1132) tracks the required release checks. The [concurrent CI PR](https://github.com/uncfreak1255-code/seascape-vacations-site/pull/1131) landed the canonical 19-route test and moved parser fixtures in `d6ea15ca`. Integration kept its complete suite.

The photo batch preserved all 777 rendered URL results for 259 catalog photo URLs at the three widths used by the templates. The full release passed 1,709 tests before integrating the concurrent CI batch.

At `752406cf`, the syntax inventory found 417 repeated JavaScript/TypeScript function groups across application code, tests, fixtures and tools. Twelve groups had named, multi-line implementations in at least two core application locations. All twelve involved form input, stored records, proof labels, access tokens or write-capable stores. A 31-case fake-store comparison demonstrated why the higher-level readers have separate contracts. A failed read yielded null for tolerant readers, a failure marker for the rejection counter, and an exception for strict confirmation or conditional-write reads. Future consolidation should isolate serialization and preserve those failure decisions with their respective owners.
