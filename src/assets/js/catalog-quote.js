// Only loaded for a dated search. A comparison cell and its card share one price.
const cache = new Map();
const usd = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});

export function showTotals(root, trip, homes, dialog) {
  if (!window.IntersectionObserver) return;
  const spans = Array.from(root.querySelectorAll("[data-catalog-total]"));
  const visible = new Set();
  const requested = new Set();
  const pending = new Set();
  const timers = [];
  const defaults = new Map(spans.map(span => [span, span.textContent]));
  function trackVisiblePrice(span) {
    if (!span.hasAttribute('data-priced')) return;
    const slug = span.dataset.catalogTotal;
    const surface = span.closest('[data-compare-column]') ? 'comparison' : 'catalog';
    window.SeascapeConversionTracking?.trackStayPriceView?.(slug, surface, JSON.stringify(trip), span);
  }
  function trackResult(slug, status) {
    try {
      window.SeascapeConversionTracking?.trackEvent("catalog_quote_result", {
        page_slug: slug, quote_status: status
      });
    } catch { /* A tracking outage must not change the displayed price. */ }
  }
  const eligible = new Set(homes.filter(slug => {
    const link = root.querySelector('.catalog-card[data-property="' + CSS.escape(slug) + '"] [data-booking-base]');
    return link && !link.closest(".catalog-card").hidden && link.pathname.startsWith("/checkout/");
  }));
  function show(slug, value) {
    for (const span of spans) {
      if (span.dataset.catalogTotal === slug) {
        span.textContent = value || defaults.get(span);
        span.toggleAttribute('data-priced', Boolean(value && value.includes('$')));
      }
    }
  }
  function display(slug, result) {
    show(slug, result.text);
    spans.forEach(span => { if (span.dataset.catalogTotal === slug && visible.has(span)) trackVisiblePrice(span); });
    timers.push(setTimeout(() => show(slug), result.expires - Date.now()));
  }
  async function load(slug) {
    requested.add(slug);
    const query = new URLSearchParams({home:slug, ...trip}).toString();
    const cached = cache.get(query);
    if (cached?.expires > Date.now()) return display(slug, cached);
    const controller = new AbortController();
    pending.add(controller);
    const timer = setTimeout(() => controller.abort(), 6000);
    show(slug, "Checking price…");
    try {
      const response = await fetch("/api/dockside-quote?" + query, {
        signal:controller.signal, priority:"low", referrerPolicy:"no-referrer"
      });
      const data = response.ok && await response.json();
      if (!pending.has(controller)) return;
      if (!Number.isFinite(data?.total) || data.total <= 0) {
        trackResult(slug, "unavailable");
        return show(slug);
      }
      const total = usd.format(data.total);
      const text = Number.isFinite(data.beforeTax) && data.beforeTax > 0 && data.beforeTax < data.total
        ? usd.format(data.beforeTax) + " before taxes · " + total + " with taxes. Cleaning and required fees included."
        : total + " total · Includes mandatory fees and taxes. Confirm at checkout.";
      const result = {text, expires:Date.now()+60000};
      cache.set(query, result);
      setTimeout(() => { if (cache.get(query) === result) cache.delete(query); }, 60000);
      display(slug, result);
      trackResult(slug, "success");
    } catch {
      if (pending.has(controller)) {
        trackResult(slug, "unavailable");
        show(slug);
      }
    } finally {
      clearTimeout(timer);
      if (pending.delete(controller)) pump();
    }
  }
  function pump() {
    for (const span of visible) {
      if (pending.size >= 2) break;
      if (dialog.open !== dialog.contains(span) || !span.getClientRects().length) continue;
      const slug = span.dataset.catalogTotal;
      if (eligible.has(slug) && !requested.has(slug)) load(slug);
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) { visible.add(entry.target); trackVisiblePrice(entry.target); }
      else visible.delete(entry.target);
    }
    pump();
  });
  spans.forEach(span => observer.observe(span));
  dialog.addEventListener("close", pump);
  return () => {
    observer.disconnect();
    dialog.removeEventListener("close", pump);
    visible.clear();
    pending.forEach(controller => controller.abort());
    pending.clear();
    timers.forEach(clearTimeout);
    defaults.forEach((value, span) => { span.textContent = value; span.removeAttribute('data-priced'); });
  };
}
