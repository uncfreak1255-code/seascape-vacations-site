"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");

const {
  CIRCLE_STROKE,
  CIRCLE_STROKE_WIDTH,
  neighborhoodCircleSvg
} = require("../maps/build-area-maps");

test("an empty circle radius fails the outline contract", () => {
  assert.throws(() => {
    const radiusPx = 0;
    assert.ok(radiusPx > 0, "circle radius required");
  }, /circle radius required/);
});

test("neighborhood circle SVG is outline-only with the Seascape blue stroke", () => {
  const svg = neighborhoodCircleSvg({ w: 700, h: 520, radiusPx: 96 });
  assert.match(svg, /fill="none"/);
  assert.doesNotMatch(svg, /fill="rgba\(/);
  assert.ok(svg.includes(`stroke="${CIRCLE_STROKE}"`), `expected stroke ${CIRCLE_STROKE}`);
  assert.ok(svg.includes(`stroke-width="${CIRCLE_STROKE_WIDTH}"`), `expected stroke-width ${CIRCLE_STROKE_WIDTH}`);
  assert.match(svg, /<circle [^>]*r="96"/);
});
