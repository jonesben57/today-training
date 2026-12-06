// Checks that plan.js is a plan the app can show, whatever its contents.
// The plan is edited from Frank (Training → Edit plan) or by hand, so nothing here
// checks particular exercises or wording: only the shape the app relies on.
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const app = require(path.join(__dirname, "..", "app.js"));
const { PLAN } = app;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const isText = (value) => typeof value === "string" && value.trim() !== "";
const isWhole = (value) => Number.isInteger(value);

test("week: all seven days, each with a title; workouts it names exist", () => {
  assert.deepEqual(Object.keys(PLAN.week).sort(), [...DAYS].sort());
  for (const [day, plan] of Object.entries(PLAN.week)) {
    assert.ok(isText(plan.title), `${day} needs a title`);
    if ("workout" in plan) assert.ok(Array.isArray(PLAN.workouts[plan.workout]), `${day}: no workout called "${plan.workout}"`);
    if ("run" in plan) assert.ok(isText(plan.run), `${day}: run must be text`);
    if ("steady" in plan) {
      assert.equal(plan.steady, true, `${day}: steady is true or left out`);
      assert.ok(PLAN.steady, `${day}: a steady-run day needs the steady block`);
      assert.ok(PLAN.trainingDay.some((item) => item.steady && (!item.days || item.days.includes(day))), `${day}: no steady-run line in trainingDay shows that day`);
    }
  }
  assert.equal(typeof PLAN.trainingNote, "string");
});

test("workouts: each exercise is [name, sets]", () => {
  for (const [name, exercises] of Object.entries(PLAN.workouts)) {
    assert.ok(Array.isArray(exercises) && exercises.length > 0, `${name}: needs at least one exercise`);
    for (const exercise of exercises) {
      assert.ok(Array.isArray(exercise) && exercise.length === 2, `${name}: each line is [exercise, sets]`);
      assert.ok(isText(exercise[0]) && isText(exercise[1]), `${name}: empty exercise or sets`);
    }
  }
});

test("track: whole numbers that make sense and a real start date", () => {
  const t = PLAN.track;
  assert.ok(isText(t.distance) && typeof t.rest === "string");
  assert.match(t.firstWeek, /^\d{4}-\d{2}-\d{2}$/, "firstWeek is YYYY-MM-DD");
  const [y, m, d] = t.firstWeek.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  assert.equal(date.toISOString().slice(0, 10), t.firstWeek, "firstWeek is a real date");
  for (const key of ["startRepeats", "addPerWeek", "maxRepeats"]) assert.ok(isWhole(t[key]) && t[key] >= 0, `${key} is a whole number`);
  assert.ok(t.startRepeats >= 1, "at least one repeat");
  assert.ok(t.maxRepeats >= t.startRepeats, "maxRepeats is at least startRepeats");
});

test("steady run: a real start date and numbers that make sense", () => {
  const s = PLAN.steady;
  if (s === undefined) return; // a plan with no steady run is fine
  assert.match(s.firstWeek, /^\d{4}-\d{2}-\d{2}$/, "firstWeek is YYYY-MM-DD");
  const [y, m, d] = s.firstWeek.split("-").map(Number);
  assert.equal(new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10), s.firstWeek, "firstWeek is a real date");
  for (const key of ["startKm", "startMinutes", "addKm", "addMinutes", "endKm"]) assert.ok(Number.isFinite(s[key]) && s[key] >= 0, `${key} is a number`);
  assert.ok(s.startKm > 0 && s.startMinutes > 0, "the first week has a distance and a time");
  assert.ok(s.endKm >= s.startKm, "endKm is at least startKm");
  if ("note" in s) assert.equal(typeof s.note, "string");
});

test("timelines: every item has a time and a title; days are real weekdays", () => {
  for (const name of ["trainingDay", "restDay"]) {
    assert.ok(Array.isArray(PLAN[name]), `${name} is a list`);
    for (const item of PLAN[name]) {
      assert.ok(isText(item.time) && isText(item.title), `${name}: each item needs a time and a title`);
      if ("detail" in item) assert.equal(typeof item.detail, "string", `${name}: detail is text`);
      if ("steady" in item) assert.equal(item.steady, true, `${name} › ${item.title}: steady is true or left out`);
      if ("days" in item) {
        assert.ok(Array.isArray(item.days) && item.days.length, `${name} › ${item.title}: days is a list`);
        for (const day of item.days) assert.ok(DAYS.includes(day), `${name} › ${item.title}: "${day}" isn't Mon…Sun`);
      }
    }
  }
});

test("mode and other (Frank's Running and Swimming plans): the set not in use draws too", () => {
  if ("mode" in PLAN) assert.ok(["run", "swim"].includes(PLAN.mode), "mode is run or swim");
  if (!("other" in PLAN)) return; // a single plan is fine
  const { steady: _gone, ...shared } = PLAN;
  const swapped = { ...shared, ...PLAN.other };
  assert.deepEqual(Object.keys(swapped.week).sort(), [...DAYS].sort());
  const monday = Date.parse("2026-11-23T12:00:00+11:00");
  for (let i = 0; i < 7; i++) assert.ok(isText(app.buildDay(new Date(monday + i * 86400000), swapped).title));
});

test("every day of a whole week draws without errors, with unique ids", () => {
  const monday = Date.parse("2026-11-23T12:00:00+11:00");
  for (let i = 0; i < 7; i++) {
    const day = app.buildDay(new Date(monday + i * 86400000), PLAN);
    assert.ok(isText(day.title));
    const ids = day.items.flatMap((item) => [item.id, ...(item.children || []).map((c) => c.id)]);
    assert.equal(new Set(ids).size, ids.length, `${day.key}: duplicate ids`);
  }
});
