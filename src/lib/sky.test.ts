import { test } from "node:test";
import assert from "node:assert/strict";
import { skyMode, sunPosition } from "./sky.ts";

function near(actual: { x: number; y: number }, x: number, y: number) {
  assert.ok(Math.abs(actual.x - x) < 0.001, `x ${actual.x} is not ${x}`);
  assert.ok(Math.abs(actual.y - y) < 0.001, `y ${actual.y} is not ${y}`);
}

test("the sun rises on the left, peaks halfway and sets on the right", () => {
  near(sunPosition(0), 35, 205);
  near(sunPosition(0.5), 200, 40);
  near(sunPosition(1), 365, 205);
});

test("progress outside 0..1 stays on the horizon", () => {
  near(sunPosition(-0.2), 35, 205);
  near(sunPosition(1.4), 365, 205);
  near(sunPosition(Number.NaN), 35, 205);
});

test("each phase has its sky, idle counts as focus", () => {
  assert.equal(skyMode("idle", false), "focus");
  assert.equal(skyMode("focus", false), "focus");
  assert.equal(skyMode("break", false), "short");
  assert.equal(skyMode("break", true), "long");
});
