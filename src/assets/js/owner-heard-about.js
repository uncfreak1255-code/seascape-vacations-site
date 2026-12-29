(function (root) {
  "use strict";

  const owner = 'form[data-track-form="owner"]';
  const source = '[name="heard_about"]';
  const question = '[name="heard_about_prompt"]';
  const allowed = /^(google(_maps|_ai)?|chatgpt|other_ai|referral|airbnb_vrbo|social|other)$/;

  function isAi(value) {
    return ["chatgpt", "google_ai", "other_ai"].includes(value);
  }

  function readSource(form) {
    const value = form?.querySelector?.(source)?.value?.trim();
    return allowed.test(value) ? value : "";
  }

  function readHeardAbout(form) {
    const heard = readSource(form);
    return {
      heard_about: heard,
      heard_about_prompt: isAi(heard) ? form.querySelector(question)?.value.trim() || "" : ""
    };
  }

  function syncCount(form) {
    const prompt = form.querySelector(question);
    const count = form.querySelector("[data-heard-about-count]");
    if (prompt && count) count.textContent = prompt.value.length + "/500";
  }

  function syncPrompt(form) {
    const field = form?.querySelector?.(".owner-heard-about-prompt");
    if (!field) return;
    const open = isAi(readSource(form));
    const prompt = form.querySelector(question);
    if (prompt) prompt.disabled = !open;
    field.classList.toggle("is-open", open);
    field.hidden = !open;
    syncCount(form);
  }

  // The submit listener resolves the sender at call time. Analytics gets only
  // the allowlisted source, never the owner's free-text question.
  function wrapTrackSender(win) {
    const name = typeof win.seascapeTrackEvent === "function" ? "seascapeTrackEvent" : "gtag";
    const send = win[name];
    if (typeof send !== "function" || send._heardAboutWrapped) return;
    function wrapped(...args) {
      const index = name === "gtag" ? 1 : 0;
      if ((!index || args[0] === "event") && args[index] === "owner_form_submit") {
        const heard = readSource(win.document.querySelector(owner));
        if (heard) args[index + 1] = { ...args[index + 1], heard_about: heard };
      }
      return send.apply(win, args);
    }
    wrapped._heardAboutWrapped = true;
    win[name] = wrapped;
  }

  function bind(win) {
    const doc = win?.document;
    if (!doc?.querySelectorAll) return;
    doc.documentElement?.classList.add("sv-js");
    for (const form of doc.querySelectorAll(owner)) {
      const select = form.querySelector(source);
      const prompt = form.querySelector(question);
      if (select && !select._heardAboutBound) {
        select.addEventListener("change", () => syncPrompt(form));
        select._heardAboutBound = true;
      }
      if (prompt && !prompt._heardAboutCountBound) {
        prompt.addEventListener("input", () => syncCount(form));
        prompt._heardAboutCountBound = true;
      }
      syncPrompt(form);
    }
    wrapTrackSender(win);
    doc.addEventListener?.("DOMContentLoaded", () => wrapTrackSender(win), { once: true });
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { bind, readHeardAbout, isAi, syncPrompt };
  } else {
    bind(root);
  }
})(typeof window !== "undefined" ? window : globalThis);
