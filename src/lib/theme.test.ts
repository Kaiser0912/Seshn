import { test } from "node:test";
import assert from "node:assert/strict";
import { parseChoice, resolveTheme } from "./theme.ts";

test("missing or junk saved values fall back to system", () => {
  assert.equal(parseChoice(null), "system");
  assert.equal(parseChoice("junk"), "system");
  assert.equal(parseChoice(""), "system");
});

test("saved choices are kept", () => {
  assert.equal(parseChoice("light"), "light");
  assert.equal(parseChoice("dark"), "dark");
  assert.equal(parseChoice("system"), "system");
});

test("system follows the device, an explicit choice wins", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
});
