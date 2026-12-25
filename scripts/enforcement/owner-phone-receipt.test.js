const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const nunjucks = require("nunjucks");

const projectRoot = path.resolve(__dirname, "../..");
const receiptRoute = "/property-management/revenue-review-requested/";
const receiptSource = fs.readFileSync(path.join(projectRoot, "src/property-management/revenue-review-requested.njk"), "utf8");
const heroSource = fs.readFileSync(path.join(projectRoot, "src/property-management/index.njk"), "utf8");
const env = new nunjucks.Environment(
  new nunjucks.FileSystemLoader(path.join(projectRoot, "src/_includes")),
  { autoescape: true }
);
const receiptHtml = env.renderString(receiptSource.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ""));

function visibleText(markup) {
  return markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function assertDirectContactLinks(markup, label) {
  for (const href of ["tel:+19417048545", "sms:+19417048545", "mailto:info@seascape-vacations.com"]) {
    assert.ok(markup.includes(`href="${href}"`), `${label} must offer ${href} without requiring a confirmation email`);
  }
}

test("both owner form UIs retain the same POST receipt without contact data in its URL", () => {
  const heroForm = heroSource.match(/<form\b[^>]*name="owner-revenue-teardown"[\s\S]*?<\/form>/);
  assert.ok(heroForm, "the approved hero form must remain present");
  const forms = [
    ["hero", env.renderString(heroForm[0])],
    ["owner lander", env.renderString('{% from "partials/owner-evaluation-form.njk" import ownerEvaluationForm %}{{ ownerEvaluationForm() }}')]
  ];

  for (const [label, html] of forms) {
    const openingTag = html.match(/<form\b[^>]*>/)?.[0];
    assert.ok(openingTag, `${label} must render a native form`);
    assert.match(openingTag, /method="POST"/, `${label} must keep submitted details out of GET URLs`);
    assert.equal(openingTag.match(/\baction="([^"]+)"/)?.[1], receiptRoute, `${label} must use the shared receipt without a query or fragment`);
  }
});

test("every receipt follow-up block offers phone and email links without an email receipt", () => {
  for (const [label, html] of [["source", receiptSource], ["rendered", receiptHtml]]) {
    const paragraphs = [...html.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/g)].map(([paragraph]) => paragraph);
    for (const phrase of ["If you skipped either one", "An owner statement is optional", "Need to add context now?"]) {
      const paragraph = paragraphs.find((candidate) => visibleText(candidate).includes(phrase));
      assert.ok(paragraph, `${label} must retain the ${phrase} instruction`);
      assertDirectContactLinks(paragraph, `${label}: ${phrase}`);
    }
  }
});

test("receipt email replies are conditional on receiving an email, without claiming delivery", () => {
  const paragraphs = [...receiptHtml.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/g)]
    .map(([paragraph]) => visibleText(paragraph))
    .filter((paragraph) => /confirmation email/i.test(paragraph));
  assert.ok(paragraphs.length > 0, "owners who receive confirmation emails must keep reply guidance");
  for (const paragraph of paragraphs) {
    assert.match(paragraph, /If you received a confirmation email, you can also reply to it\./);
    assert.doesNotMatch(paragraph, /reply to (?:your|the) confirmation email/i);
  }
  assert.doesNotMatch(visibleText(receiptHtml), /we (?:have )?(?:sent|emailed) (?:you|a confirmation)|check your (?:email|inbox)/i);
});

test("receipt preserves its noindex route, qualified follow-up and property-authority boundary", () => {
  assert.ok(receiptSource.includes(`permalink: "${receiptRoute}"`));
  assert.match(receiptSource, /pageRobots: "noindex, follow"/);
  assert.match(receiptSource, /eleventyExcludeFromCollections: true/);
  const text = visibleText(receiptHtml);
  assert.match(text, /Your 48-hour review request is in\./);
  assert.match(text, /A real Seascape person will follow up, usually within 48 hours\./);
  assert.match(text, /We confirm property ownership or authorized management before sharing property-specific details\./);
  assert.match(text, /An owner statement is optional/);
  assert.match(text, /one-page revenue review/);
  for (const href of ["/property-management/", "/property-management/vacation-rental-management-fees-florida/", "/property-management/switch-vacation-rental-management-company/", "/property-management/#pricing", "/research/owner-fee-revenue-leak-benchmark-2026/"]) {
    assert.ok(receiptHtml.includes(`href="${href}"`), `${href} must stay available`);
  }
});

test("receipt remains static and does not depend on or expose submitted contact details", () => {
  assert.doesNotMatch(receiptSource, /<script\b|\bURLSearchParams\b|\b(?:localStorage|sessionStorage)\b|location\.(?:search|hash)/i);
  assert.doesNotMatch(receiptSource, /\{[{%]/, "receipt needs no template contact fields or conditional personalization");
  for (const [, href] of receiptHtml.matchAll(/\bhref="([^"]+)"/g)) {
    assert.doesNotMatch(href, /\?/, `receipt link must not carry submitted details: ${href}`);
    if (href.includes("#")) {
      assert.equal(href, "/property-management/#pricing", "receipt fragments must be fixed navigation anchors, never submitted details");
    }
    if (/^(?:tel|sms|mailto):/.test(href)) {
      assert.ok(["tel:+19417048545", "sms:+19417048545", "mailto:info@seascape-vacations.com"].includes(href), "direct contacts must remain fixed public business destinations");
    }
  }
});
