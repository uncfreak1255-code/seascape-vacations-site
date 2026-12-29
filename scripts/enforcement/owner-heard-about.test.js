const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const {
  HEARD_ABOUT_VALUES,
  HEARD_ABOUT_AI_VALUES,
  buildOwnerLeadContact
} = require("../../netlify/functions/_owner-lead-contacts");
const { OWNER_LEAD_FORM_NAME } = require("../../netlify/functions/_owner-lead-metrics");
const { buildInternalOwnerLeadNotifyEmail } = require("../../netlify/functions/_owner-lead-confirmation");
const heardAboutJs = require("../../src/assets/js/owner-heard-about.js");

const OPTION_LABELS = {
  google: "Google search",
  google_maps: "Google Maps",
  chatgpt: "ChatGPT",
  google_ai: "Google AI (Gemini / AI Mode)",
  other_ai: "Perplexity, Claude or other AI",
  referral: "Referral from an owner or friend",
  airbnb_vrbo: "Airbnb or Vrbo",
  social: "Social media",
  other: "Other"
};

function read(...parts) {
  return fs.readFileSync(path.join(projectRoot, "src", ...parts), "utf8");
}

function payload(data = {}) {
  return {
    id: "heard-1",
    created_at: "2026-11-26T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      name: "Pat Owner",
      email: "pat@example.com",
      heard_about: "chatgpt",
      heard_about_prompt: "best vacation rental manager in Bradenton",
      event_name: "owner_form_submit",
      ...data
    }
  };
}

function fakeForm({ heard = "", prompt = "best vacation rental manager in Bradenton" } = {}) {
  const promptField = {
    className: "owner-heard-about-prompt",
    hidden: false,
    classList: {
      toggle(name, on) {
        this._open = name === "is-open" ? on : this._open;
      }
    },
    setAttribute(name) {
      if (name === "hidden") this.hidden = true;
    },
    removeAttribute(name) {
      if (name === "hidden") this.hidden = false;
    }
  };
  const select = {
    value: heard,
    addEventListener(type, handler) {
      if (type === "change") this.change = handler;
    }
  };
  const promptInput = { value: prompt, disabled: false, addEventListener() {} };
  const count = { textContent: "" };
  return {
    promptField,
    promptInput,
    count,
    select,
    querySelector(selector) {
      if (selector === '[name="heard_about"]') return select;
      if (selector === '[name="heard_about_prompt"]') return promptInput;
      if (selector === ".owner-heard-about-prompt") return promptField;
      if (selector === "[data-heard-about-count]") return count;
      return null;
    }
  };
}

test("both owner form UIs share the optional heard-about partial", () => {
  const partial = read("_includes", "partials", "owner-heard-about-field.njk");
  assert.match(partial, /name="heard_about"/);
  assert.match(partial, /name="heard_about_prompt"/);
  assert.match(partial, /How did you hear about us\? \(optional\)/);
  assert.match(partial, /What did you ask it\? \(optional\)/);
  assert.match(partial, /e\.g\. best vacation rental manager in Bradenton/);
  assert.match(partial, /data-heard-about-count/);
  assert.doesNotMatch(partial, /\brequired\b/);
  assert.doesNotMatch(partial, /owner-heard-about-prompt"[^>]*\bhidden\b/);
  const promptMarkup = partial.match(/<input\b[^>]*name="heard_about_prompt"[^>]*>/);
  assert.ok(promptMarkup, "shared prompt input exists for the no-JavaScript fallback");
  assert.doesNotMatch(promptMarkup[0], /\bdisabled\b/);
  const sourceFields = read("_includes", "partials", "owner-form-source-fields.njk");
  assert.ok(sourceFields.includes('src="/assets/js/owner-heard-about.js"'));
  assert.ok(sourceFields.includes('document.documentElement.classList.add("sv-js")'));
  assert.ok(sourceFields.includes("if (document.documentElement)"));
  for (const value of HEARD_ABOUT_VALUES) {
    assert.ok(partial.includes(`value="${value}"`), `missing option ${value}`);
    assert.ok(partial.includes(`>${OPTION_LABELS[value]}<`), `missing label for ${value}`);
  }
  assert.equal(HEARD_ABOUT_AI_VALUES.join(","), "chatgpt,google_ai,other_ai");

  const hub = read("property-management", "index.njk");
  const lander = read("_includes", "partials", "owner-evaluation-form.njk");
  assert.ok(lander.includes('{% include "partials/owner-heard-about-field.njk" %}'));
  assert.ok(!hub.includes("heard_about"));
  assert.ok(!hub.includes('partials/owner-heard-about-field.njk'));
  assert.ok(hub.includes('{% include "partials/owner-form-source-fields.njk" %}'));
});

test("contacts keep allowlisted sources and drop tampered or non-AI prompts without rejecting the lead", () => {
  const kept = buildOwnerLeadContact(payload());
  assert.equal(kept.heardAbout, "chatgpt");
  assert.equal(kept.heardAboutPrompt, "best vacation rental manager in Bradenton");

  const google = buildOwnerLeadContact(payload({
    heard_about: "google",
    heard_about_prompt: "should not store"
  }));
  assert.equal(google.heardAbout, "google");
  assert.equal(google.heardAboutPrompt, "");

  const blank = buildOwnerLeadContact(payload({ heard_about: "", heard_about_prompt: "x" }));
  assert.equal(blank.email, "pat@example.com");
  assert.equal(blank.heardAbout, "");
  assert.equal(blank.heardAboutPrompt, "");

  const tampered = buildOwnerLeadContact(payload({ heard_about: "not-a-source" }));
  assert.equal(tampered.heardAbout, "");
  assert.equal(tampered.heardAboutPrompt, "");

  const long = "x".repeat(600);
  const clipped = buildOwnerLeadContact(payload({ heard_about_prompt: long }));
  assert.equal(clipped.heardAboutPrompt.length, 500);
});

test("internal notify email carries heard-about and the AI prompt", () => {
  const contact = buildOwnerLeadContact(payload());
  const message = buildInternalOwnerLeadNotifyEmail(contact);
  assert.match(message.text, /Heard about us: chatgpt/);
  assert.match(message.text, /What they asked: best vacation rental manager in Bradenton/);

  const none = buildInternalOwnerLeadNotifyEmail(buildOwnerLeadContact(payload({
    heard_about: "",
    heard_about_prompt: ""
  })));
  assert.match(none.text, /Heard about us: \(none\)/);
  assert.match(none.text, /What they asked: \(none\)/);
});

function trackingWindow(form) {
  const events = [];
  const ready = [];
  const win = {
    seascapeTrackEvent(eventName, payload) {
      events.push({ eventName, payload });
    },
    document: {
      documentElement: { classList: { add() {} } },
      querySelector: (selector) => (
        selector === 'form[data-track-form="owner"]' ? form : form.querySelector(selector)
      ),
      querySelectorAll: (selector) => (
        selector === 'form[data-track-form="owner"]' ? [form] : []
      ),
      addEventListener(type, handler) {
        if (type === "DOMContentLoaded") ready.push(handler);
        if (type === "submit") this._submit = handler;
      }
    }
  };
  return { win, events, ready };
}

function installClosedOverTracking(win) {
  function trackEvent(eventName, payload) {
    win.seascapeTrackEvent(eventName, payload);
  }
  win.document.addEventListener("submit", function (event) {
    const form = event.target;
    if (!form || (form.dataset && form.dataset.skipGlobalSubmitTrack === "true")) return;
    trackEvent(form.dataset.formSubmitEvent, { page_slug: form.dataset.pageSlug });
  });
  win.SeascapeConversionTracking = { trackEvent };
}

test("JS shows the prompt only for AI sources", () => {
  const aiForm = fakeForm({ heard: "chatgpt" });
  heardAboutJs.syncPrompt(aiForm);
  assert.equal(aiForm.promptField.hidden, false);
  assert.equal(aiForm.promptField.classList._open, true);
  assert.equal(aiForm.promptInput.disabled, false);
  assert.deepEqual(heardAboutJs.readHeardAbout(aiForm), {
    heard_about: "chatgpt",
    heard_about_prompt: "best vacation rental manager in Bradenton"
  });

  const mapsForm = fakeForm({ heard: "google_maps" });
  heardAboutJs.syncPrompt(mapsForm);
  assert.equal(mapsForm.promptField.hidden, true);
  assert.equal(mapsForm.promptInput.disabled, true);
  assert.equal(heardAboutJs.readHeardAbout(mapsForm).heard_about_prompt, "");
  assert.equal(heardAboutJs.isAi("google"), false);
  assert.equal(heardAboutJs.isAi("google_ai"), true);
  for (const value of ["", ...HEARD_ABOUT_VALUES]) {
    const form = fakeForm({ heard: value });
    const open = HEARD_ABOUT_AI_VALUES.includes(value);
    heardAboutJs.syncPrompt(form);
    assert.equal(form.promptField.hidden, !open, value || "default");
    assert.equal(form.promptInput.disabled, !open, value || "default");
    assert.equal(heardAboutJs.readHeardAbout(form).heard_about, value);
  }
});

test("binding and source changes disable only the prompt while retaining its value and count", () => {
  const prompt = "Synthetic owner-form regression prompt";
  const form = fakeForm({ prompt });
  const { win } = trackingWindow(form);
  heardAboutJs.bind(win);
  assert.equal(form.promptInput.disabled, true);

  for (const value of ["chatgpt", "referral", "other_ai", "", "google_ai"]) {
    form.select.value = value;
    form.select.change();
    const open = HEARD_ABOUT_AI_VALUES.includes(value);
    assert.equal(form.promptInput.disabled, !open, value || "default");
    assert.equal(form.promptField.hidden, !open, value || "default");
    assert.equal(form.promptInput.value, prompt);
    assert.equal(form.count.textContent, `${prompt.length}/500`);
  }
});

test("production script order puts heard-about on owner_form_submit", () => {
  const form = fakeForm({ heard: "other_ai", prompt: "Bradenton property manager" });
  form.dataset = {
    formSubmitEvent: "owner_form_submit",
    pageSlug: "property-management"
  };
  const { win, events, ready } = trackingWindow(form);

  heardAboutJs.bind(win);
  installClosedOverTracking(win);
  win.document._submit({ target: form });
  assert.equal(events[0].eventName, "owner_form_submit");
  assert.equal(events[0].payload.heard_about, "other_ai");
  assert.equal("heard_about_prompt" in events[0].payload, false);

  form.dataset.skipGlobalSubmitTrack = "true";
  events.length = 0;
  win.SeascapeConversionTracking.trackEvent("owner_form_submit", { page_slug: "property-management" });
  assert.equal(events[0].payload.heard_about, "other_ai");
  assert.equal("heard_about_prompt" in events[0].payload, false);

  win.SeascapeConversionTracking.trackEvent("owner_form_start", { page_slug: "property-management" });
  assert.equal(events[1].payload.heard_about, undefined);
  assert.equal("heard_about_prompt" in events[1].payload, false);

  const lateForm = fakeForm({ heard: "chatgpt" });
  lateForm.dataset = { formSubmitEvent: "owner_form_submit", pageSlug: "property-management" };
  const late = trackingWindow(lateForm);
  delete late.win.seascapeTrackEvent;
  heardAboutJs.bind(late.win);
  late.win.seascapeTrackEvent = function (eventName, payload) {
    late.events.push({ eventName, payload });
  };
  late.ready.forEach((handler) => handler());
  installClosedOverTracking(late.win);
  late.win.document._submit({ target: lateForm });
  assert.equal(late.events[0].payload.heard_about, "chatgpt");
  assert.equal("heard_about_prompt" in late.events[0].payload, false);

  const piiForm = fakeForm({ heard: "chatgpt", prompt: "Ask Jane Smith in Bradenton" });
  piiForm.dataset = { formSubmitEvent: "owner_form_submit", pageSlug: "property-management" };
  const pii = trackingWindow(piiForm);
  heardAboutJs.bind(pii.win);
  installClosedOverTracking(pii.win);
  pii.win.document._submit({ target: piiForm });
  assert.equal(pii.events[0].payload.heard_about, "chatgpt");
  assert.equal("heard_about_prompt" in pii.events[0].payload, false);

  const tamperedForm = fakeForm({ heard: "not-a-source", prompt: "Ask Jane Smith" });
  tamperedForm.dataset = { formSubmitEvent: "owner_form_submit", pageSlug: "property-management" };
  const tampered = trackingWindow(tamperedForm);
  heardAboutJs.bind(tampered.win);
  installClosedOverTracking(tampered.win);
  tampered.win.document._submit({ target: tamperedForm });
  assert.equal(tampered.events[0].payload.heard_about, undefined);

  const source = fs.readFileSync(path.join(projectRoot, "src", "assets", "js", "owner-heard-about.js"), "utf8");
  assert.doesNotMatch(source, /next\.heard_about_prompt/);
});

test("the gtag fallback enriches only owner submission events and preserves the original payload", () => {
  const form = fakeForm({ heard: "chatgpt", prompt: "private text" });
  const { win, ready } = trackingWindow(form);
  delete win.seascapeTrackEvent;
  const calls = [];
  win.gtag = (...args) => calls.push(args);
  heardAboutJs.bind(win);
  ready.forEach(handler => handler());
  const payload = Object.freeze({ page_slug: "owner" });
  win.gtag("config", "owner_form_submit", payload);
  win.gtag("event", "another_event", payload);
  win.gtag("event", "owner_form_submit", payload);
  assert.deepEqual(calls, [
    ["config", "owner_form_submit", payload],
    ["event", "another_event", payload],
    ["event", "owner_form_submit", { page_slug: "owner", heard_about: "chatgpt" }]
  ]);
});
