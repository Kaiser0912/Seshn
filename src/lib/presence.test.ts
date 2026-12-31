import { test } from "node:test";
import assert from "node:assert/strict";
import {
  deriveMeta,
  friendStatusRank,
  readPresenceState,
  ribbonText,
  sessionFocusMinutes,
  shortDuration,
  type PresenceMeta,
  type PresenceTimerInput,
} from "./presence.ts";

const MIN = 60_000;

const running: PresenceTimerInput = {
  phase: "focus",
  phaseStartedAt: 1_000_000,
  pausedAt: null,
  accumulatedPauseMs: 0,
  pomodorosCompleted: 0,
  bankedFocusMs: 0,
  sessionStartedAt: 1_000_000,
  focusMs: 25 * MIN,
};

test("deriveMeta: idle and paused broadcast nothing", () => {
  assert.equal(deriveMeta({ ...running, phase: "idle", phaseStartedAt: null }), null);
  assert.equal(deriveMeta({ ...running, pausedAt: 1_500_000 }), null);
});

test("deriveMeta: running focus → effective start + banked focus", () => {
  const meta = deriveMeta({
    ...running,
    accumulatedPauseMs: 2 * MIN,
    pomodorosCompleted: 2,
  });
  assert.deepEqual(meta, {
    phase: "focus",
    since: 1_000_000 + 2 * MIN,
    focusMsBefore: 50 * MIN,
    focusMs: 25 * MIN,
  });
});

test("deriveMeta: running break keeps the phase", () => {
  assert.equal(deriveMeta({ ...running, phase: "break" })?.phase, "break");
});

test("deriveMeta: focus from blocks left early counts", () => {
  const meta = deriveMeta({ ...running, pomodorosCompleted: 1, bankedFocusMs: 12 * MIN });
  assert.equal(meta?.focusMsBefore, 37 * MIN);
});

test("deriveMeta: a break taken before any focus broadcasts nothing", () => {
  assert.equal(deriveMeta({ ...running, phase: "break", sessionStartedAt: null }), null);
});

const focusMeta: PresenceMeta = {
  phase: "focus",
  since: 0,
  focusMsBefore: 50 * MIN,
  focusMs: 25 * MIN,
};

test("sessionFocusMinutes: banked + in-progress block", () => {
  assert.equal(sessionFocusMinutes(focusMeta, 12 * MIN + 30_000), 62);
});

test("sessionFocusMinutes: in-progress block capped at its length", () => {
  assert.equal(sessionFocusMinutes(focusMeta, 40 * MIN), 75);
});

test("sessionFocusMinutes: clock skew (now before since) never subtracts", () => {
  assert.equal(sessionFocusMinutes({ ...focusMeta, since: 5 * MIN }, 0), 50);
});

test("sessionFocusMinutes: break counts banked focus only", () => {
  assert.equal(sessionFocusMinutes({ ...focusMeta, phase: "break" }, 99 * MIN), 50);
});

test("shortDuration", () => {
  assert.equal(shortDuration(0), "0m");
  assert.equal(shortDuration(59), "59m");
  assert.equal(shortDuration(60), "1h");
  assert.equal(shortDuration(72), "1h 12m");
});

test("readPresenceState: validates, strips extras, one meta per user", () => {
  const map = readPresenceState({
    a: [{ ...focusMeta, presence_ref: "x" }],
    b: [{ phase: "coding", since: 1, focusMsBefore: 0, focusMs: 1 }],
    c: [{ phase: "focus", since: "1", focusMsBefore: 0, focusMs: 1 }],
    d: [],
  });
  assert.deepEqual([...map.keys()], ["a"]);
  assert.deepEqual(map.get("a"), focusMeta);
});

test("readPresenceState: multi-tab → focus beats break, then latest since", () => {
  const brk = { ...focusMeta, phase: "break", since: 900 };
  const early = { ...focusMeta, since: 100 };
  const late = { ...focusMeta, since: 500 };
  const map = readPresenceState({ u: [brk, early, late] });
  assert.deepEqual(map.get("u"), late);
});

test("friendStatusRank: focusing > break > done > idle", () => {
  const brk: PresenceMeta = { ...focusMeta, phase: "break" };
  assert.equal(friendStatusRank(focusMeta, false), 3);
  assert.equal(friendStatusRank(brk, true), 2);
  assert.equal(friendStatusRank(undefined, true), 1);
  assert.equal(friendStatusRank(undefined, false), 0);
});

test("ribbonText: invites you when you're idle", () => {
  assert.equal(ribbonText(["Ayush"], false), "Ayush is studying right now");
  assert.equal(ribbonText(["Ayush", "Pawan"], false), "Ayush and Pawan are studying right now");
  assert.equal(ribbonText(["Ayush", "Pawan", "Dev"], false), "Ayush and 2 others are studying right now");
});

test("ribbonText: counts you in once you've started", () => {
  assert.equal(ribbonText(["Ayush"], true), "You and Ayush are in this together");
  assert.equal(ribbonText(["Ayush", "Pawan", "Dev"], true), "You and 3 friends are in this together");
});
