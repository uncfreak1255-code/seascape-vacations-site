"use strict";

const { extractAuthorizedSourceSectionText } = require("./search-brief-gate");

function briefMentionsContentFile(briefContent, relativePath, source) {
  const authorizedSourceText = extractAuthorizedSourceSectionText(briefContent);
  if (authorizedSourceText.includes(relativePath)) {
    return true;
  }

  const route = getCurrentRoute(relativePath, source);
  if (route === "/") {
    return false;
  }

  return Boolean(route && authorizedSourceText.includes(route));
}

function selectBriefForContentFile(briefs, relativePath, source) {
  return briefs.find((brief) => briefMentionsContentFile(brief.content, relativePath, source)) || null;
}

function getCurrentRoute(relativePath, source) {
  const permalinkMatch = source.match(/^permalink:\s*["']([^"']+)["']/m);
  if (permalinkMatch) {
    return permalinkMatch[1];
  }

  const withoutSrc = relativePath.replace(/^src/, "").replace(/\.(?:njk|html)$/i, "");
  if (withoutSrc.endsWith("/index")) {
    return `${withoutSrc.slice(0, -"/index".length)}/`;
  }

  return `${withoutSrc}/`;
}

module.exports = { getCurrentRoute, selectBriefForContentFile };
