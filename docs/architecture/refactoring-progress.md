# Site architecture work and task pool

Starting revision `534c5614`, 2026-12-01. The normal build wrote 173 pages and verified all eight catalog destinations. The six existing catalog, projection, availability and property-truth suites passed 84 tests before changes.

| Work | Evidence and disposition |
| --- | --- |
| Catalog and availability identity | Eight ordered pairs were duplicated. The availability response and build now derive from the same projection. A synthetic ID change failed on base and passed after migration. The build helper retains its tested zero-argument, fresh-file interface. See [the decision](../adr/0001-catalog-owned-listing-identity.md). |
| Projection settings and freshness | The cache validator and Eleventy data loader spell the path setting and 36-hour window separately. Preserve failure diagnostics, the age override, and the seven-home projection contract. |
| Legacy Hostaway normalizers | Removed the raw-sync listing mapper after tracing its last production caller to the retired functions in `2a3e2975`. The only remaining Site caller was a bathroom invariant. It now checks the older field names against the supported migration-diff adapter; the existing adapter test covers newer field names. The rollback CLI and snapshot format remain covered by the producer suite. |
| Module dependencies | Trace executable imports and template composition, identify cycles and runtime-only relationships, and link the existing flow and state maps. |
| External delivery | Guest retry, owner confirmation, proof labels and metrics have different effects and persistence contracts. Inspect the state owners before considering any shared writer. |

## Calendar and projection round

The date controls and Hostaway field rules for selected stays and suggested openings had drifted into two files. Both now use the booking calendar-day module for strict dates, UTC day arithmetic and provider flags. The live endpoint and card renderer share the New York business date. The build hydrator still requests its existing UTC start date. Suggested openings retain provider-row normalization and price summaries. Selected-stay answers retain their stricter status, complete-coverage requirement and reason codes.

The data loader owns the safe projection path and the availability normalizer owns its freshness calculation. The build validator keeps each diagnostic. A differential run over 215 results covered malformed dates, leap days, string flags, freshness boundaries and the normalized live catalog shape. The before/after JSON matched byte for byte. The paired cross-consumer deadline assertion runs in the unit suite.

## Release verification round

The built entity-schema check owned its own route list and parser. It omitted the Bradenton vs Sarasota guide, which the live smoke already requires. A synthetic built site with only that guide's organization schema removed passed the old local check. The new check rejects it and accepts the healthy control. The local and live checks now exercise the same 19-route contract.

Four release, search, design and push callers now share Git change discovery. The release gate still rejects an empty range; callers that explicitly allow an empty selection still receive one. The separate brief CLI also reads untracked briefs and trims each path. The content-voice checker combines committed, staged and unstaged paths. Their selection rules differ.

Link, schema, recovery and internal-link checks use the existing rendered-route module to enumerate built pages. Raw JSON validation gets the exact script bytes; route inspection keeps its trimmed blocks. Asset tests include upper-case extensions and shell checks exclude symlinks, so those inventories keep their own selection rules.
