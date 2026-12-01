const assert = require("node:assert/strict");
const test = require("node:test");
const { catalogImage, importedImage, templateImage } = require("../cache/hostaway-images");

test("property imports, catalog records and template renditions preserve their URL contracts", () => {
  const asset = "https://hostaway-platform.s3.us-west-2.amazonaws.com/house.jpg?original";
  const cdn = "https://bookingenginecdn.hostaway.com/house.jpg";
  assert.equal(importedImage(asset), cdn + "?width=1600&quality=80&format=webp&v=2");
  assert.equal(catalogImage(asset), importedImage(asset));
  assert.equal(templateImage(asset), cdn + "?width=800&quality=82&format=webp&v=2");

  const local = "/images/house.webp?version=3";
  assert.equal(templateImage(local), local);
  assert.equal(catalogImage(local), "/images/house.webp");
  assert.equal(importedImage(undefined), null);
  assert.equal(catalogImage(undefined), undefined);
  assert.equal(templateImage(undefined), "");

  const legacy = "http://bookingenginecdn.hostaway.com/house.jpg";
  assert.equal(importedImage(legacy), legacy);
  assert.equal(catalogImage(legacy, 640), legacy + "?width=640&quality=80&format=webp&v=2");
});
