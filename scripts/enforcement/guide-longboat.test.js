const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const source = fs.readFileSync(path.join(root, 'src/guides/anna-maria-island-vs-longboat-key.html'), 'utf8');

test('Longboat comparison represents verified grocery and transit options', () => {
  // Independent facts: Publix store1432; MCAT Route5; Town Breeze page.
  assert.match(source, /Publix at (?:the )?Shoppes of Bay Isles/);
  assert.match(source, /365 days a year/);
  assert.match(source, /Breeze OnDemand/);
  assert.doesNotMatch(source, /No full grocery|no public transit|trolley[^<.]{0,100}(?:during peak season|during season)/i);
});

test('Longboat comparison corrects location and removes unsafe certainty', () => {
  assert.match(source, /Waterfront Restaurant in the (?:city|City) of Anna Maria/);
  assert.doesNotMatch(source, /Waterfront Restaurant in Holmes Beach|Both islands affected equally|Usually late summer \(Aug-Oct\)|you access it from AMI|Shallow sandbars/i);
  assert.match(source, /North Shore Road/);
  assert.match(source, /conditions can differ between beaches/);
});

test('Longboat retains the approved ledger, source icons and original conversion tracking', () => {
  assert.match(source, /extends "layouts\/guide-decision-ledger\.njk"/);
  assert.match(source, /uiIcon\("info"\)/);
  assert.match(source, /data-track-event="guide_book_direct_click" data-guide-slug="anna-maria-island-vs-longboat-key"/);
  assert.doesNotMatch(source, /<style\b|\bstyle=|data-prototype-ui|preview-toolbar/);
  for (const href of ['/properties/dockside-dreams/','/properties/the-oasis/','/properties/river-house/','/properties/sarasota-luxe/','/properties/','/stays/bradenton-waterfront-vacation-rentals/','/stays/family-vacation-rentals-anna-maria-island/']) assert.ok(source.includes(`href="${href}"`), href);
});

test('Longboat comparison adds the two-home stay handoff after the stay verdict', () => {
  assert.match(source, /id="cw-6"[\s\S]*?<\/section>\n\{% set stayHereGuide = "anna-maria-island-vs-longboat-key" %\}\{% include "partials\/guide-stay-here\.njk" %\}\n<section class="cw-step wl-step" id="cw-7">/);
  assert.match(source, /<title>Anna Maria Island vs Longboat Key — Which Beach Is Right for You\?<\/title>/);
  assert.match(source, /name="description" content="Local's honest comparison of Anna Maria Island and Longboat Key — beaches, rental prices, dining, vibe, and which is better for families\. Browse our properties\."/);

  const stay = JSON.parse(fs.readFileSync(path.join(root, 'src/_data/guideStayHere.json'), 'utf8'))['anna-maria-island-vs-longboat-key'];
  assert.equal(stay.eyebrow, 'Where to stay');
  assert.deepEqual(stay.homes.map((home) => home.home), ['dockside-dreams', 'sarasota-luxe']);
  for (const home of stay.homes) {
    assert.doesNotMatch(home.fit, /[—–;]/);
    assert.doesNotMatch(home.fit, /\$|\d+\s*%|savings|dolphin|manatee|on Anna Maria Island|on the island/i);
    assert.match(home.fit, /mainland|reached by car|mean a drive/);
  }
  assert.match(stay.homes[0].fit, /Bradenton/);
  assert.match(stay.homes[0].fit, /not fishing/);
  assert.match(stay.homes[1].fit, /downtown Sarasota/);
  assert.match(stay.homes[1].fit, /Confirm groups over 8/);

  const ledger = JSON.parse(fs.readFileSync(path.join(root, 'docs/status/page-ledger.json'), 'utf8'));
  const entry = ledger.pages.find((page) => page.route === '/guides/anna-maria-island-vs-longboat-key/');
  assert.equal(entry.kind, 'content');
  assert.equal(entry.verdict, null);
  assert.equal(entry.verdictDue, '2027-01-11');
  assert.match(entry.baseline, /16 clicks \/ 909 impressions \/ pos 6\.4/);
  assert.match(entry.baseline, /measurements\.jsonl/);

  const predictions = JSON.parse(fs.readFileSync(path.join(root, 'docs/status/page-ledger-predictions.json'), 'utf8'));
  const prediction = predictions.predictions.find((item) => item.route === '/guides/anna-maria-island-vs-longboat-key/');
  assert.equal(prediction.metric, 'guide_property_check_dates_click');
  assert.equal(prediction.secondary.metric, 'guide_stay_click');
  assert.equal(prediction.direction, 'up');
  assert.equal(prediction.band, 'small');
  assert.equal(prediction.secondary.direction, 'up');
  assert.equal(prediction.secondary.band, 'small');
  assert.equal(prediction.control, '/guides/is-anna-maria-island-worth-visiting/');
  assert.equal(prediction.earlyReadSeen, false);
  assert.match(prediction.baselineRef, /measurements\.jsonl/);
  assert.match(prediction.baselineRef, /16 clicks \/ 909 impressions \/ pos 6\.4/);
});

test('built Longboat guide renders one two-home stay handoff and keeps the frozen title', () => {
  const built = fs.readFileSync(path.join(root, '_site/guides/anna-maria-island-vs-longboat-key/index.html'), 'utf8');
  assert.deepEqual(built.match(/data-guide-stay-here="dockside-dreams,sarasota-luxe"/g), ['data-guide-stay-here="dockside-dreams,sarasota-luxe"']);
  assert.match(built, /<title>Anna Maria Island vs Longboat Key — Which Beach Is Right for You\?<\/title>/);
  assert.match(built, /name="description" content="Local's honest comparison of Anna Maria Island and Longboat Key — beaches, rental prices, dining, vibe, and which is better for families\. Browse our properties\."/);
  assert.match(built, /data-track-event="guide_property_check_dates_click" data-guide-slug="anna-maria-island-vs-longboat-key" data-property-slug="dockside-dreams" data-placement="guide_stay_here"/);
  assert.match(built, /data-track-event="guide_property_check_dates_click" data-guide-slug="anna-maria-island-vs-longboat-key" data-property-slug="sarasota-luxe" data-placement="guide_stay_here"/);
  assert.match(built, /data-track-event="guide_stay_click" data-guide-slug="anna-maria-island-vs-longboat-key" data-placement="guide_stay_here" data-track-label="Compare all Seascape homes"/);
});
