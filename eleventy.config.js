const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { renderAnalyticsTrafficScript } = require("./scripts/enforcement/analytics-traffic");

function formatDateLabel(isoString) {
  if (!isoString) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(isoString));
}

function toHostawayCdn(url, width = 800, quality = 82) {
  const value = String(url || "").trim();
  if (!value) return value;

  const cleanValue = value.split("?")[0];

  if (cleanValue.includes("bookingenginecdn.hostaway.com/")) {
    return `${cleanValue}?width=${width}&quality=${quality}&format=webp&v=2`;
  }

  const hostawayPrefix = "https://hostaway-platform.s3.us-west-2.amazonaws.com/";
  if (cleanValue.startsWith(hostawayPrefix)) {
    const assetPath = cleanValue.slice(hostawayPrefix.length);
    return `https://bookingenginecdn.hostaway.com/${assetPath}?width=${width}&quality=${quality}&format=webp&v=2`;
  }

  return value;
}

const ENTITY_COVERAGE_OUTPUT_PATHS = new Set([
  // Keep this list narrow to proven gaps from coverage checks.
  "/guides/index.html",
]);

const SITE = require("./src/_data/site.json");
const ORGANIZATION_ENTITY_SCHEMA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  legalName: SITE.legalName,
  url: SITE.url,
  description: SITE.description,
  disambiguatingDescription: SITE.disambiguatingDescription,
  areaServed: ["Bradenton, FL", "Sarasota, FL"],
  telephone: SITE.phone,
  email: SITE.email,
  address: SITE.address,
  logo: `${SITE.url}/logo-optimized.png`,
  sameAs: SITE.sameAsLinks,
});

const SEO_PAGES_PATH = "src/_data/seoPages.json";

function hasEntityCoverageSchema(content) {
  return /"@type"\s*:\s*"(Organization|LocalBusiness)"/.test(content);
}

module.exports = function(eleventyConfig) {
  const root = process.cwd();
  const gitTimestampCache = new Map();
  const gitPatternTimestampCache = new Map();

  function readLatestGitTimestamp(...candidatePaths) {
    let latestTimestamp = null;

    for (const candidatePath of candidatePaths.flat().filter(Boolean)) {
      const resolvedPath = path.isAbsolute(candidatePath)
        ? candidatePath
        : path.join(root, candidatePath);

      if (!fs.existsSync(resolvedPath)) {
        continue;
      }

      let isoString = gitTimestampCache.get(resolvedPath);

      if (isoString === undefined) {
        try {
          const relativePath = path.relative(root, resolvedPath);
          isoString = execFileSync("git", ["log", "-1", "--format=%cI", "--", relativePath], {
            cwd: root,
            encoding: "utf8",
          }).trim();
        } catch {
          isoString = "";
        }

        if (!isoString) {
          isoString = new Date(fs.statSync(resolvedPath).mtimeMs).toISOString();
        }

        gitTimestampCache.set(resolvedPath, isoString);
      }

      if (!latestTimestamp || new Date(isoString) > new Date(latestTimestamp)) {
        latestTimestamp = isoString;
      }
    }

    return latestTimestamp;
  }

  function readLatestGitSearchTimestamp(pattern, candidatePath) {
    const cacheKey = `${pattern}\0${candidatePath}`;
    if (gitPatternTimestampCache.has(cacheKey)) {
      return gitPatternTimestampCache.get(cacheKey);
    }

    let isoString = "";
    try {
      const relativePath = path.relative(root, path.join(root, candidatePath));
      isoString = execFileSync(
        "git",
        ["log", "-1", "--format=%cI", `-S${pattern}`, "--", relativePath],
        { cwd: root, encoding: "utf8" }
      ).trim();
    } catch {
      isoString = "";
    }

    gitPatternTimestampCache.set(cacheKey, isoString || null);
    return isoString || null;
  }

  eleventyConfig.addNunjucksGlobal("gitLastModifiedIso", (...candidatePaths) =>
    readLatestGitTimestamp(...candidatePaths)
  );
  eleventyConfig.addNunjucksGlobal("gitLastModifiedDate", (...candidatePaths) => {
    const isoString = readLatestGitTimestamp(...candidatePaths);
    return isoString ? isoString.slice(0, 10) : null;
  });
  eleventyConfig.addNunjucksGlobal("gitLastModifiedLabel", (...candidatePaths) =>
    formatDateLabel(readLatestGitTimestamp(...candidatePaths))
  );

  function latestIsoString(...candidateTimestamps) {
    let latestTimestamp = null;
    for (const isoString of candidateTimestamps) {
      if (
        isoString &&
        (!latestTimestamp || new Date(isoString) > new Date(latestTimestamp))
      ) {
        latestTimestamp = isoString;
      }
    }
    return latestTimestamp;
  }

  // Per-entry freshness for the data-driven owner and stay pages. The history
  // walk (first-parent ordering, shallow-clone degradation, batched blob reads)
  // lives in scripts/seo/seo-page-history.js so the enforcement suite can
  // exercise it against controlled fixture repositories.
  //
  // Content freshness for generated SEO pages. Sitemap <lastmod> uses this
  // page-specific signal so shared templates cannot re-flatten every generated
  // route. Visible page "Updated" labels and JSON-LD dateModified use the
  // rendered helper below, which can include shared template/support files
  // without weakening the sitemap signal.
  const { buildSeoPageHistory: buildSeoPageEntryHistory } =
    require("./scripts/seo/seo-page-history.js");
  let seoPageHistory = null;

  function getSeoPageHistory() {
    if (!seoPageHistory) {
      seoPageHistory = buildSeoPageEntryHistory({ cwd: root, warn: console.warn });
    }
    return seoPageHistory;
  }

  function seoPageContentTimestamp(group, slug, ...fallbackPaths) {
    const history = getSeoPageHistory();
    const entryTimestamp = history.get(`${group}/${slug}`);
    const governanceTimestamp = group === "vacationer"
      ? readLatestGitSearchTimestamp(`"${slug}"`, "src/_data/seoGovernance.js")
      : null;
    const ownerProofTimestamp = group === "owner"
      ? readLatestGitTimestamp(
        fallbackPaths.filter((candidatePath) => candidatePath === "src/_data/ownerProofAssets.json")
      )
      : null;
    const pageSpecificTimestamp = latestIsoString(
      entryTimestamp,
      governanceTimestamp,
      ownerProofTimestamp
    );

    return (
      pageSpecificTimestamp ||
      readLatestGitTimestamp(SEO_PAGES_PATH, ...fallbackPaths)
    );
  }

  function seoPageRenderedTimestamp(group, slug, ...fallbackPaths) {
    return latestIsoString(
      seoPageContentTimestamp(group, slug, ...fallbackPaths),
      readLatestGitTimestamp(...fallbackPaths)
    );
  }

  eleventyConfig.addNunjucksGlobal("seoPageLastModifiedIso", (group, slug, ...fallbackPaths) =>
    seoPageRenderedTimestamp(group, slug, ...fallbackPaths)
  );
  eleventyConfig.addNunjucksGlobal("seoPageLastModifiedDate", (group, slug, ...fallbackPaths) => {
    const isoString = seoPageRenderedTimestamp(group, slug, ...fallbackPaths);
    return isoString ? isoString.slice(0, 10) : null;
  });
  eleventyConfig.addNunjucksGlobal("seoPageLastModifiedLabel", (group, slug, ...fallbackPaths) =>
    formatDateLabel(seoPageRenderedTimestamp(group, slug, ...fallbackPaths))
  );
  eleventyConfig.addNunjucksGlobal("seoPageSitemapLastModifiedDate", (group, slug, ...fallbackPaths) => {
    const isoString = seoPageContentTimestamp(group, slug, ...fallbackPaths);
    return isoString ? isoString.slice(0, 10) : null;
  });

  // Pass through static assets (preserves current design)
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy("hero-optimized.jpg");
  eleventyConfig.addPassthroughCopy("hero-mobile.jpg");
  eleventyConfig.addPassthroughCopy("*.png");
  eleventyConfig.addPassthroughCopy("*.webp");
  eleventyConfig.addPassthroughCopy("*.avif");
  eleventyConfig.addPassthroughCopy("_headers");
  eleventyConfig.addPassthroughCopy({ "src/_redirects": "_redirects" });
  eleventyConfig.addPassthroughCopy({ "src/llms.txt": "llms.txt" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  // IndexNow ownership key (public by design): https://www.indexnow.org/documentation
  eleventyConfig.addPassthroughCopy({
    "src/e2d90a819ed5456a8cd4a51bfebaf8d1.txt": "e2d90a819ed5456a8cd4a51bfebaf8d1.txt"
  });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  eleventyConfig.on("eleventy.after", () => {
    const root = process.cwd();
    for (const [source, target] of [
      [path.join(root, "src", "_redirects"), path.join(root, "_site", "_redirects")],
      [path.join(root, "src", "llms.txt"), path.join(root, "_site", "llms.txt")],
      [path.join(root, "src", "robots.txt"), path.join(root, "_site", "robots.txt")],
      [
        path.join(root, "src", "e2d90a819ed5456a8cd4a51bfebaf8d1.txt"),
        path.join(root, "_site", "e2d90a819ed5456a8cd4a51bfebaf8d1.txt")
      ]
    ]) {
      if (fs.existsSync(source)) {
        fs.copyFileSync(source, target);
      }
    }
    for (const fragment of ["owner-aliases", "reviews-canonical", "legacy-platform-aliases", "cms-probes", "retired-guides"]) {
      fs.appendFileSync(
        path.join(root, "_site", "_redirects"),
        "\n" + fs.readFileSync(path.join(root, "scripts", "redirects", fragment), "utf8")
      );
    }
    require("./scripts/enforcement/listing-id-owned").writeGeneratedClientListingIdMap(root);
    const guestSrc = path.join(root, "src", "css", "guest.css");
    const guestOut = path.join(root, "_site", "css", "guest.css");
    const motionSrc = path.join(root, "src", "css", "motion.css");
    const shellSrc = path.join(root, "src", "css", "shell-v4.css");
    if (fs.existsSync(guestSrc) && fs.existsSync(motionSrc)) {
      if (!fs.existsSync(shellSrc)) {
        throw new Error("eleventy.config.js: src/css/shell-v4.css is required for the concatenated guest stylesheet");
      }
      fs.mkdirSync(path.dirname(guestOut), { recursive: true });
      const fontCss = fs.readFileSync(path.join(root, "src/css/guest-fonts.css"), "utf8");
      // Omit standalone first-party prose notes from the served bundle. Keep license and tooling comments.
      const guestCss = fs.readFileSync(guestSrc, "utf8").replace(
        /^\/\* [^*]*(?:\*(?!\/)[^*]*)*\*\/[ \t]*$/gm,
        note => /@|copyright|license|spdx/i.test(note) ? note : ""
      );
      fs.writeFileSync(guestOut, fontCss + "\n" + guestCss + "\n" + fs.readFileSync(motionSrc, "utf8") + "\n" + fs.readFileSync(shellSrc, "utf8"));
    }
    // trip-sheet.css is at its size cap; the card rating and chip rules live in trip-sheet-cards.css and ship inside it.
    const tripSrc = path.join(root, "src", "css", "trip-sheet.css");
    const tripCardsSrc = path.join(root, "src", "css", "trip-sheet-cards.css");
    if (fs.existsSync(tripSrc) && fs.existsSync(tripCardsSrc)) {
      const tripOut = path.join(root, "_site", "css", "trip-sheet.css");
      fs.mkdirSync(path.dirname(tripOut), { recursive: true });
      fs.writeFileSync(tripOut, fs.readFileSync(tripSrc, "utf8") + "\n" + fs.readFileSync(tripCardsSrc, "utf8"));
    }
    require("./scripts/fonts/fallbacks").writeFontFallbacks(root);
  });

  eleventyConfig.addFilter("propertySchemaAmenities", require("./scripts/regenerate-property-surfaces").renderSchemaAmenityLabels);
  eleventyConfig.addFilter("propertyAmenityItems", require("./scripts/property-amenity-items").propertyAmenityItems);
  eleventyConfig.addFilter("propertyAmenityGroups", require("./scripts/property-amenity-items").propertyAmenityGroups);
  eleventyConfig.addFilter("propertyHighlights", require("./scripts/property-amenity-items").propertyHighlights);
  eleventyConfig.addFilter("roomPhotos", require("./scripts/property-amenity-items").roomPhotos);
  eleventyConfig.addFilter("galleryOrder", (photos, ids) => {
    if (!ids) return photos;
    const lead = ids.split(" ").map(id => photos.find(photo => photo.src.endsWith(`/${id}.webp`)));
    if (lead.includes(undefined) || new Set(lead).size !== lead.length) {
      throw new Error(`Invalid property gallery selection: ${ids}`);
    }
    return [...lead, ...photos.filter(photo => !lead.includes(photo))];
  });
  eleventyConfig.addFilter("sleepingRooms", require("./scripts/property-amenity-items").sleepingRooms);
  eleventyConfig.addFilter("guestFirstName", require("./scripts/guest-name").guestFirstName);
  eleventyConfig.addFilter("numberWord", require("./scripts/enforcement/home-count-word").numberWord);
  eleventyConfig.addFilter("homeOperator", require("./scripts/enforcement/home-count-word").homeOperator);
  eleventyConfig.addFilter("airbnbRating", (listingId) => require("./scripts/enforcement/airbnb-rating").airbnbRatingLabel(listingId));
  // Google's VacationRental rule wants 5+ decimal places, so an area-level point
  // is written as a JSON number literal with five decimals (27.49000).
  // Values that already carry 5+ decimals are written unchanged.
  eleventyConfig.addFilter("schemaCoordinate", (value) => {
    const text = String(value);
    return (text.split(".")[1] || "").length >= 5 ? text : Number(value).toFixed(5);
  });
  eleventyConfig.addFilter("propertyBySlug", (properties, slug) => {
    const property = properties.find((entry) => entry.slug === slug);
    if (!property) throw new Error(`Unknown property slug: ${slug}`);
    return property;
  });

  eleventyConfig.addFilter("seoTitle", function(title) {
    if (!title) return "Seascape Vacations | Florida Gulf Coast Vacation Rentals";
    if (title.includes("Seascape")) return title;
    return `${title} | Seascape Vacations`;
  });
  
  eleventyConfig.addFilter("seoDescription", function(description) {
    if (!description) return "Luxury vacation rentals on Florida's Gulf Coast. Book direct and save.";
    return description;
  });

  eleventyConfig.addFilter("stripHtml", function(input) {
    return String(input || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  });

  eleventyConfig.addFilter("json", function(input) {
    return JSON.stringify(input || null);
  });

  eleventyConfig.addFilter("imgProxy", function(url, width = 800) {
    return toHostawayCdn(url, width, 82);
  });

  // Appends the sharp rendition (scripts/prepare-hd-property-photos.js) to a
  // srcset when one exists for this photo; otherwise adds nothing.
  const photoHd = new Map(require("./src/_data/photoHd.json").map((entry) => [entry.src, entry.width]));
  eleventyConfig.addFilter("hdSrcset", function(src) {
    const width = photoHd.get(src);
    return width ? `, ${src.replace(/\.webp$/, "-hd.webp")} ${width}w` : "";
  });

  eleventyConfig.addFilter("dateLabel", function(dateStr) {
    const value = String(dateStr || "").trim();
    if (!value) return "";
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00Z` : value;
    return formatDateLabel(normalized) || value;
  });

  eleventyConfig.addFilter("monthYear", function(dateStr) {
    const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(dateStr || ""));
    if (!match) return dateStr || "";
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    if (month < 1 || month > 12) return dateStr;
    return `${MONTH_NAMES[month - 1]} ${year}`;
  });

  const analyticsTrafficScript = renderAnalyticsTrafficScript(require("./src/_data/site.json").analytics.ga4MeasurementId);
  eleventyConfig.addTransform("committedFontReferences", require("./scripts/fonts/references").fontReferences);
  eleventyConfig.addTransform("stableFontFallbacks", require("./scripts/fonts/fallbacks").fontFallbacks);
  eleventyConfig.addTransform("intrinsicImageDimensions", require("./scripts/images/dimensions").imageDimensions);
  eleventyConfig.addTransform("analyticsTraffic", function(content, outputPath) {
    if (!outputPath || !outputPath.endsWith(".html")) return content;
    return content.replace(/<head\b[^>]*>/i, (head) => head + analyticsTrafficScript);
  });

  eleventyConfig.addTransform("entitySchemaCoverage", function(content, outputPath) {
    if (!outputPath || !outputPath.endsWith(".html")) {
      return content;
    }

    const relativeOutputPath = outputPath.split(path.sep).join("/").replace(/^.*\/_site/, "");
    if (!ENTITY_COVERAGE_OUTPUT_PATHS.has(relativeOutputPath)) {
      return content;
    }

    if (hasEntityCoverageSchema(content)) {
      return content;
    }

    return content.replace(
      /<\/head>/i,
      `<script type="application/ld+json">${ORGANIZATION_ENTITY_SCHEMA}</script></head>`
    );
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data"
    },
    templateFormats: ["njk", "html", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};
