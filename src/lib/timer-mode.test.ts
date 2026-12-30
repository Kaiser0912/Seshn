import { test } from "node:test";
import assert from "node:assert/strict";
import { isLongBreak, switchMode, totalFocusMs } from "./timer-mode.ts";
import type { PersistedState } from "./timer-store.ts";

const MIN = 60_000;
const NOW = 1_800_000_000_000;

function state(over: Partial<PersistedState> = {}): PersistedState {
  return {
    phase: "idle",
    phaseStartedAt: null,
    pausedAt: null,
    accumulatedPauseMs: 0,
    pomodorosCompleted: 0,
    sessionStartedAt: null,
    breakKind: null,
    bankedFocusMs: 0,
    focusMs: 25 * MIN,
    shortBreakMs: 5 * MIN,
    longBreakMs: 15 * MIN,
    sessionGoal: 8,
    longBreakInterval: 4,
    soundEnabled: true,
    tickingEnabled: false,
    volume: 0.5,
    autoStartBreaks: true,
    autoStartFocus: true,
    ...over,
  };
}

const focusing = (elapsedMin: number, over: Partial<PersistedState> = {}) =>
  state({
    phase: "focus",
    phaseStartedAt: NOW - elapsedMin * MIN,
    sessionStartedAt: NOW - elapsedMin * MIN,
    ...over,
  });

test("idle to a break: full length, paused, and no session has begun", () => {
  const s = switchMode(state(), "short", NOW);
  assert.equal(s.phase, "break");
  assert.equal(s.phaseStartedAt, NOW);
  assert.equal(s.pausedAt, NOW);
  assert.equal(s.sessionStartedAt, null);
  assert.equal(isLongBreak(s), false);
});

test("a long break can be chosen with no pomodoros done", () => {
  const s = switchMode(state(), "long", NOW);
  assert.equal(s.breakKind, "long");
  assert.equal(isLongBreak(s), true);
});

test("a break with no session goes back to idle on Focus", () => {
  const s = switchMode(switchMode(state(), "long", NOW), "focus", NOW + MIN);
  assert.equal(s.phase, "idle");
  assert.equal(s.phaseStartedAt, null);
  assert.equal(s.pausedAt, null);
  assert.equal(s.breakKind, null);
});

test("leaving a running focus block keeps its minutes, not the pomodoro", () => {
  const s = switchMode(focusing(12, { pomodorosCompleted: 1 }), "short", NOW);
  assert.equal(s.phase, "break");
  assert.equal(s.pausedAt, null); // was running, keeps running
  assert.equal(s.pomodorosCompleted, 1);
  assert.equal(totalFocusMs(s, NOW), (25 + 12) * MIN);
});

test("leaving a paused focus block keeps only the time actually focused", () => {
  const s = switchMode(focusing(15, { pausedAt: NOW - 10 * MIN }), "short", NOW);
  assert.equal(totalFocusMs(s, NOW), 5 * MIN);
  assert.equal(s.pausedAt, NOW); // was paused, stays paused
});

test("minutes from several early exits add up", () => {
  const a = switchMode(focusing(10), "short", NOW);
  const b = switchMode(a, "focus", NOW + 2 * MIN);
  assert.equal(b.phase, "focus");
  const c = switchMode(b, "long", NOW + 9 * MIN);
  assert.equal(totalFocusMs(c, NOW + 20 * MIN), 17 * MIN);
});

test("a block never counts for more than its length", () => {
  assert.equal(totalFocusMs(focusing(300), NOW), 25 * MIN);
});

test("switching between breaks restarts at full length", () => {
  const a = switchMode(focusing(10), "short", NOW);
  const b = switchMode(a, "long", NOW + 3 * MIN);
  assert.equal(isLongBreak(b), true);
  assert.equal(b.phaseStartedAt, NOW + 3 * MIN);
  assert.equal(b.accumulatedPauseMs, 0);
});

test("choosing the current mode changes nothing", () => {
  const idle = state();
  const focus = focusing(5);
  const long = switchMode(idle, "long", NOW);
  assert.equal(switchMode(idle, "focus", NOW), idle);
  assert.equal(switchMode(focus, "focus", NOW), focus);
  assert.equal(switchMode(long, "long", NOW + MIN), long);
});

test("without a choice, every Nth pomodoro still earns a long break", () => {
  const at = (n: number) => state({ phase: "break", pomodorosCompleted: n });
  assert.equal(isLongBreak(at(4)), true);
  assert.equal(isLongBreak(at(3)), false);
  assert.equal(isLongBreak(at(0)), false);
});

test("an earned long break can be swapped for a short one", () => {
  const s = switchMode(
    state({ phase: "break", pomodorosCompleted: 4, sessionStartedAt: NOW - MIN }),
    "short",
    NOW,
  );
  assert.equal(isLongBreak(s), false);
});

test("timers saved before these fields existed count the same", () => {
  const old: Partial<PersistedState> = focusing(12, { pomodorosCompleted: 2 });
  delete old.bankedFocusMs;
  delete old.breakKind;
  assert.equal(totalFocusMs(old as PersistedState, NOW), (50 + 12) * MIN);
});
