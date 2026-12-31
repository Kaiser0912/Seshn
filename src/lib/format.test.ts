import { test } from "node:test";
import assert from "node:assert/strict";
import { pomodoroLabel } from "./format.ts";

test("pomodoros read as progress, done, or over goal", () => {
  assert.equal(pomodoroLabel(4, 6), "4 of 6 pomodoros");
  assert.equal(pomodoroLabel(6, 6), "6 pomodoros");
  assert.equal(pomodoroLabel(8, 6), "8 pomodoros, 2 over goal");
  assert.equal(pomodoroLabel(1, 1), "1 pomodoro");
  assert.equal(pomodoroLabel(0, 8), "0 of 8 pomodoros");
  assert.equal(pomodoroLabel(3, null), "3 pomodoros");
});
