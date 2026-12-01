const OWNER_FILE = "src/_data/properties-fallback.json";

function catalogListings(catalog) {
  if (!Array.isArray(catalog) || catalog.length === 0) {
    throw new Error(`${OWNER_FILE} has no catalog rows`);
  }

  const slugs = new Set();
  return catalog.map((row) => {
    const slug = row && typeof row.slug === "string" ? row.slug.trim() : "";
    const listingId = row && row.listingId != null ? String(row.listingId).trim() : "";
    if (!listingId) {
      throw new Error(`${OWNER_FILE} row ${slug || "(missing slug)"} is missing listingId`);
    }
    if (!slug) {
      throw new Error(`${OWNER_FILE} row is missing slug`);
    }
    if (slugs.has(slug)) {
      throw new Error(`${OWNER_FILE} duplicate slug ${slug}`);
    }
    slugs.add(slug);
    return { slug, id: listingId };
  });
}

function listingIdBySlug(catalog) {
  return Object.fromEntries(catalogListings(catalog).map(({ slug, id }) => [slug, id]));
}

module.exports = { OWNER_FILE, catalogListings, listingIdBySlug };
