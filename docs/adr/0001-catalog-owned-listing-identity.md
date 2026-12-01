# Derive booking identity from the catalog

Accepted 2026-12-01. The public catalog owns the mapping between a home slug and its booking listing ID. The order of homes in the availability response follows catalog order. Keep the existing string IDs and response fields.

The live availability endpoint used to carry an eight-row copy. A parity test caught drift after an edit, but every listing change still required two edits. Importing the Eleventy property loader into the function would also pull in build-time enrichment, environment settings and filesystem reads.

The booking module now projects ordered identities from supplied catalog rows. The function uses a literal JSON import so its deployment bundle can trace the asset. The build derives its slug lookup and the tracking script's inverse lookup from the same rows. File reads and tracking-script generation belong to the build caller. Historical ID recovery when restoring a backup stays in the producer.
