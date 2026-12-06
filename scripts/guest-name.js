// Guest reviews show a first name only, the way booking apps do. Structured data uses the same
// name so what search engines read matches what the page shows.
function guestFirstName(author) {
  const first = String(author || "").trim().split(/\s+/)[0] || "";
  if (!first) return "Guest";
  // Only an all-capital or all-lower-case name is re-cased, so "McDonald" and "DeShawn" stay as written.
  if (first !== first.toUpperCase() && first !== first.toLowerCase()) return first;
  return first.toLowerCase().replace(/(^|[-'’])(\p{L})/gu, (_, mark, letter) => mark + letter.toUpperCase());
}

module.exports = { guestFirstName };
