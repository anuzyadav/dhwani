// Developed by Anuz Yadav, https://www.instagram.com/anuzz_yadu
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOWLS, bessel, pattern, rimRoot } from "./bowl.js";

const near = (a, b, by = 1e-3) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("Bessel values match published tables", () => {
  near(bessel(0, 0), 1);
  near(bessel(0, 2.404826), 0);
  near(bessel(1, 1), 0.440051);
  near(bessel(5, 8), 0.185775);
});

test("the rim is free: slopes vanish at the published roots", () => {
  near(rimRoot(2, 1), 3.05424);
  near(rimRoot(3, 1), 4.20119);
  near(rimRoot(1, 2), 5.33144);
});

test("a pattern with n diameters repeats n times round the plate", () => {
  const size = 201;
  const map = pattern(4, 2, size);
  const at = (a) => map[Math.round(100 + 80 * Math.sin(a)) * size + Math.round(100 + 80 * Math.cos(a))];
  near(at(0), at(Math.PI / 2), 0.02);
  near(at(0), -at(Math.PI / 4), 0.05);
});

test("a pattern is scaled to one and empty outside the plate", () => {
  const map = pattern(3, 3, 128);
  near(Math.max(...map.map(Math.abs)), 1);
  assert.equal(map[0], 0);
});

test("every bowl has a pattern and a higher pitch than the last", () => {
  BOWLS.forEach((bowl, i) => {
    assert.ok(pattern(...bowl.shape, 64).some((v) => v !== 0));
    assert.ok(pattern(...bowl.blend, 64).every(Number.isFinite));
    if (i) assert.ok(bowl.pitch > BOWLS[i - 1].pitch);
  });
});
