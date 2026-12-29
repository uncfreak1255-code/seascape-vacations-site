// Owner first-touch (#826): external referrer host, utm_*, ref, landing path;
// no contact details. Runs sitewide so a guide/stay landing keeps the source.
(function () {
  "use strict";
  if (typeof window !== "undefined" && window.__seascapeOwnerFirstTouchLoaded) return;
  if (typeof window !== "undefined") window.__seascapeOwnerFirstTouchLoaded = true;

  var KEY = "sv_owner_first_touch";
  var FIELDS = ["referrer", "utm_source", "utm_medium", "utm_campaign", "ref", "landing_path"];

  function clean(value) {
    var text = String(value || "").trim().toLowerCase().slice(0, 100);
    if (text.indexOf("@") !== -1 || /\d[\d\s().+-]{6,}\d/.test(text)) return "";
    return text;
  }

  function referrerHost(referrer, ownHost) {
    try {
      var host = new URL(referrer).hostname;
      return host && host !== ownHost ? host : "";
    } catch (_error) {
      return "";
    }
  }

  function landingPath(win) {
    var path = win.location && typeof win.location.pathname === "string"
      ? win.location.pathname
      : "/";
    if (!path) path = "/";
    if (path.charAt(0) !== "/") path = "/" + path;
    // Query and hash never enter first-touch storage.
    if (path.indexOf("?") !== -1 || path.indexOf("#") !== -1) return "";
    if (path.indexOf("@") !== -1 || /\d[\d\s().+-]{6,}\d/.test(path)) return "";
    if (path !== "/" && path.charAt(path.length - 1) !== "/") path += "/";
    return path.slice(0, 200);
  }

  function readTouch(win) {
    var params = new URLSearchParams(win.location.search || "");
    return {
      referrer: clean(referrerHost(win.document.referrer, win.location.hostname)),
      utm_source: clean(params.get("utm_source")),
      utm_medium: clean(params.get("utm_medium")),
      utm_campaign: clean(params.get("utm_campaign")),
      ref: clean(params.get("ref")),
      landing_path: landingPath(win)
    };
  }

  function firstTouch(win) {
    var stored = null;
    try {
      stored = JSON.parse(win.sessionStorage.getItem(KEY) || "null");
    } catch (_error) {
      stored = null;
    }
    if (stored && typeof stored === "object") return stored;
    var touch = readTouch(win);
    try {
      win.sessionStorage.setItem(KEY, JSON.stringify(touch));
    } catch (_error) {
      // Storage blocked: this page still fills the form.
    }
    return touch;
  }

  function fill(win) {
    var touch = firstTouch(win);
    var forms = win.document.querySelectorAll('form[data-track-form="owner"]');
    Array.prototype.forEach.call(forms, function (form) {
      FIELDS.forEach(function (name) {
        var input = form.querySelector('input[type="hidden"][name="' + name + '"]');
        if (input) input.value = name === "landing_path"
          ? String(touch[name] || "")
          : clean(touch[name]);
      });
    });
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { fill: fill, firstTouch: firstTouch, clean: clean, landingPath: landingPath, KEY: KEY, FIELDS: FIELDS };
  } else {
    fill(window);
  }
})();
