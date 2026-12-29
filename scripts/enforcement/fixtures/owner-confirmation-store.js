function createMemoryStore(initial = {}) {
  const values = new Map(Object.entries(initial));
  const etags = new Map();
  let etagCounter = 1;

  return {
    async get(key, options = {}) {
      if (!values.has(key)) return null;
      const value = values.get(key);
      if (options.type === "json") {
        return typeof value === "string" ? JSON.parse(value) : value;
      }
      return typeof value === "string" ? value : JSON.stringify(value);
    },
    async getWithMetadata(key, options = {}) {
      if (!values.has(key)) return null;
      const data = await this.get(key, options);
      return { data, etag: etags.get(key) };
    },
    async set(key, value, options = {}) {
      const exists = values.has(key);
      if (options.onlyIfNew && exists) {
        return { modified: false };
      }
      if (options.onlyIfMatch) {
        if (!exists || etags.get(key) !== options.onlyIfMatch) {
          return { modified: false };
        }
      }
      values.set(key, value);
      const etag = `etag-${etagCounter++}`;
      etags.set(key, etag);
      return { modified: true, etag };
    },
    _values: values
  };
}

module.exports = { createMemoryStore };
