# Site architecture work and task pool

Starting revision `534c5614`, 2026-12-01. The normal build wrote 173 pages and verified all eight catalog destinations. The six existing catalog, projection, availability and property-truth suites passed 84 tests before changes.

| Work | Evidence and disposition |
| --- | --- |
| Catalog and availability identity | Eight ordered pairs were duplicated. The availability response and build now derive from the same projection. A synthetic ID change failed on base and passed after migration. The build helper retains its tested zero-argument, fresh-file interface. See [the decision](../adr/0001-catalog-owned-listing-identity.md). |
| Projection settings and freshness | The cache validator and Eleventy data loader spell the path setting and 36-hour window separately. Preserve failure diagnostics, the age override, and the seven-home projection contract. |
| Legacy Hostaway normalizers | Check the retired raw-sync consumer, migration-diff contract and active rollback command before deleting test-only code. |
| Module dependencies | Trace executable imports and template composition, identify cycles and runtime-only relationships, and link the existing flow and state maps. |
| External delivery | Guest retry, owner confirmation, proof labels and metrics have different effects and persistence contracts. Inspect the state owners before considering any shared writer. |
