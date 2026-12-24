# Stay price visibility tracking

Site emits `stay_price_view` when a successful, current quote is painted into a
price surface that is connected, rendered, and intersects the visible browser
viewport. Each tab deduplicates by canonical home, surface, and an in-memory
fingerprint of the selected stay. The fingerprint is never sent.

The event has two parameters:

| Parameter | Meaning | Allowed values |
| --- | --- | --- |
| `page_slug` | Canonical home slug, including on catalog pages | The eight slugs in `src/_data/properties-fallback.json` |
| `price_surface` | Guest-facing place where the price appeared | `catalog`, `comparison`, `property`, `mobile_bar`, `calendar` |

The event intentionally excludes dates, guest count, quoted amount, listing
ID, email, and the stay fingerprint. Existing `catalog_quote_result` and
`property_quote_result` events continue to describe quote request outcomes.
They are not substitutes for a rendered visible price.

The current Site-owned path is:

1. `stay_price_view` records a visible price.
2. Existing `catalog_book_direct_click` or `property_booking_page_click`
   records a direct-booking handoff. Site preserves `sv_handoff_id`,
   `sv_session_id`, trip parameters, and home identity in that handoff.
3. Hosted checkout arrival is currently unknown because Hostaway blocks Site
   scripts and no explicit arrival page view is available. Completion is proven
   when the same-browser `/done` `purchase` event reconciles to an exact
   Hostaway reservation. Site-side clicks and handoff IDs do not prove arrival
   or booking.

No `linker.domains` setting is present in the Site GA4 configuration. Site
passes its explicit handoff identifiers and trip context, but it cannot prove
GA4 client identity continuity into the hosted checkout or observe checkout
arrival there. Analytics owns the same-browser `/done` purchase and exact
reservation reconciliation used to prove completion. This runbook does not
authorize changing external Analytics or checkout configuration.

Local coverage is `tests/visual/stay-price-checkout.spec.js`, which uses a
mock quote and mock checkout for every home at both configured browser widths.
It checks event parameters and that dates, guest count, listing ID, home slug,
and handoff ID survive the direct checkout navigation. Run it with:

```sh
npx playwright test tests/visual/stay-price-checkout.spec.js
```

Passing local tests proves Site wiring against mock responses. It does not
prove event ingestion, cross-domain session continuity, a live checkout, or
booking completion. Analytics owns those readbacks and business-stage
classifications.
