# Site Scripts

## Safe Hostaway projection path

By default the build uses the local property catalog and requests availability from the public booking calendar. To supply the Ops projection, set its path before building.

```bash
SEASCAPE_SAFE_PROPERTY_PROJECTION_PATH=/path/to/properties-latest.json npm run build
```

When that path is set, the build validates that all public property cards have
fresh projected availability before Eleventy runs. Raw Hostaway auth, webhooks,
broker reads, and snapshots now belong in `seascape-ops`, not this site repo.

## `pull-property-truth.js`

Legacy normalization helper for `src/_data/properties-fallback.json`, which is
the canonical local property-data authority for bedrooms, bathrooms, guest
capacity, and structured amenity facts. It no longer fetches Hostaway directly
from this repo.

Rollback:

```bash
node scripts/pull-property-truth.js --restore-last-good
```

The helper still preserves the legacy normalizers and last-good rollback path
for tests and one-time migration diffing. New Hostaway pulls should be produced
as safe projections from `seascape-ops`.

## `regenerate-property-surfaces.js`

The script reads `src/_data/poolHeatPolicy.json` through `src/_data/poolHeat.js` and updates `guestFacts.poolHeat` for paid homes in `src/_data/properties-fallback.json`. The catalog owns the other facts, including free heat. Neither command calls Hostaway.

```bash
npm run property:truth:regen
npm run property:truth:check
```

Run `property:truth:regen` after an approved source change. The read-only `property:truth:check` fails if regeneration would change the catalog, `src/llms.txt` or a property template.
