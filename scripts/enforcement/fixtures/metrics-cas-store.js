const { createHash } = require("node:crypto");

// Adapt simple sequential test stores to the Netlify conditional-write API.
function withTestMetricsCas(store) {
  const set = store.set?.bind(store);
  const etag = data => createHash("sha256").update(typeof data === "string" ? data : JSON.stringify(data)).digest("hex");
  store.getWithMetadata = async (key, options) => {
    const data = await store.get(key, options);
    return data == null ? null : { data, etag: etag(data) };
  };
  if (set) store.set = async (key, value, options = {}) => {
    if (options.onlyIfNew || options.onlyIfMatch) {
      const current = await store.get(key, { type: "text", consistency: "strong" });
      if ((options.onlyIfNew && current != null) || (options.onlyIfMatch && (current == null || etag(current) !== options.onlyIfMatch))) {
        return { modified: false };
      }
    }
    return (await set(key, value, options)) || { modified: true, etag: etag(value) };
  };
  return store;
}

module.exports = { withTestMetricsCas };
