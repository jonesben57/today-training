// Date logic, midnight rollover, track progression, ticks and the "only today" rule.
// These read the plan from app.js, so they keep passing after you edit exercises.
// Run from the project folder:  node --test
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const app = require(path.join(ROOT, "app.js"));
const { PLAN } = app;
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");

// Every moment below spells out Sydney's UTC offset (+11:00 in summer, +10:00 in winter),
// so the expected answers don't rely on any time-zone code. "+10:30" means "noon-ish on
// that date whichever offset applies", for long sweeps that cross daylight saving.
const dayAt = (iso, plan = PLAN) => app.buildDay(new Date(iso), plan);
const WEEKDAY_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const trackEntry = PLAN.trainingDay.find((entry) => entry.track);

/* ------------------------------------------------------- every weekday -- */

const FIRST_WEEK = [
  ["2026-11-23", "Mon", "Monday 23 November"],
  ["2026-11-24", "Tue", "Tuesday 24 November"],
  ["2026-11-25", "Wed", "Wednesday 25 November"],
  ["2026-11-26", "Thu", "Thursday 26 November"],
  ["2026-11-27", "Fri", "Friday 27 November"],
  ["2026-11-28", "Sat", "Saturday 28 November"],
  ["2026-11-29", "Sun", "Sunday 29 November"],
];

for (const [date, weekday, label] of FIRST_WEEK) {
  test(`${label} shows ${weekday}'s session from 00:00 to 23:59:59.999`, () => {
    const plan = PLAN.week[weekday];
    const steadyDay = plan.steady === true && Boolean(PLAN.steady);
    const lapDay = Boolean(plan.run) && !steadyDay;
    const swimOnly = !plan.workout && !lapDay && !steadyDay &&
      PLAN.trainingDay.some((e) => /swim/i.test(e.title) && !e.track && !e.steady && e.days && e.days.includes(weekday));
    const isRest = !plan.workout && !lapDay && !steadyDay && !swimOnly;
    const timeline = (isRest ? PLAN.restDay : PLAN.trainingDay)
      .filter((e) => !e.days || e.days.includes(weekday))
      .filter((e) => (!e.gym || plan.workout) && (!e.track || lapDay) && (!e.steady || steadyDay));

    for (const clock of ["00:00:00.000", "05:45:00.000", "12:00:00.000", "23:59:59.999"]) {
      const day = dayAt(`${date}T${clock}+11:00`);
      assert.equal(day.key, date, clock);
      assert.equal(day.weekday, weekday);
      assert.equal(day.dateLabel, label);
      assert.equal(day.title, plan.title);
      assert.equal(day.note, isRest || swimOnly ? "" : PLAN.trainingNote);
      assert.deepEqual(day.items.map((i) => i.time), timeline.map((e) => e.time));

      const gym = day.items.find((i) => i.children);
      if (plan.workout) assert.deepEqual(gym.children.map((c) => [c.title, c.detail]), PLAN.workouts[plan.workout]);
      else assert.equal(gym, undefined);

      const track = day.items.find((i) => i.title.startsWith(`${trackEntry.title} · `));
      assert.equal(Boolean(track), lapDay, "track only on lap days");
      assert.equal(day.items.some((i) => i.steady), steadyDay, "the steady run only on steady-run days");
      if (steadyDay) assert.equal(day.items.some((i) => i.track), false, "no laps on a steady-run day");
      if (track) assert.equal(track.detail, [plan.run, PLAN.track.rest].filter(Boolean).join(" · ")); // as app.js builds it: an empty rest adds nothing
    }
  });
}

test("weekday is right for every date across two years (weekday from the calendar date)", () => {
  let checked = 0;
  for (let t = Date.UTC(2026, 10, 1); t <= Date.UTC(2028, 11, 31); t += 86400000) {
    const d = new Date(t);
    const key = d.toISOString().slice(0, 10);
    const day = dayAt(`${key}T12:00:00+10:30`);
    assert.equal(day.key, key);
    assert.equal(day.weekday, WEEKDAY_KEYS[d.getUTCDay()], key);
    assert.equal(day.title, PLAN.week[WEEKDAY_KEYS[d.getUTCDay()]].title, key);
    checked++;
  }
  assert.equal(checked, 792); // 1 Nov 2026 → 31 Dec 2028
});

/* ---------------------------------------------------- midnight rollover -- */

const MIDNIGHTS = [
  // last moment of one day, first moment of the next (Sydney time)
  ["2026-11-22T23:59:59.999+11:00", "2026-11-23T00:00:00.000+11:00", "Sun", "Mon"],
  ["2026-11-23T23:59:59.999+11:00", "2026-11-24T00:00:00.000+11:00", "Mon", "Tue"],
  ["2026-11-24T23:59:59.999+11:00", "2026-11-25T00:00:00.000+11:00", "Tue", "Wed"],
  ["2026-11-25T23:59:59.999+11:00", "2026-11-26T00:00:00.000+11:00", "Wed", "Thu"],
  ["2026-11-26T23:59:59.999+11:00", "2026-11-27T00:00:00.000+11:00", "Thu", "Fri"],
  ["2026-11-27T23:59:59.999+11:00", "2026-11-28T00:00:00.000+11:00", "Fri", "Sat"],
  ["2026-11-28T23:59:59.999+11:00", "2026-11-29T00:00:00.000+11:00", "Sat", "Sun"],
  ["2026-11-29T23:59:59.999+11:00", "2026-11-30T00:00:00.000+11:00", "Sun", "Mon"],
  // New Year
  ["2026-12-31T23:59:59.999+11:00", "2027-01-01T00:00:00.000+11:00", "Thu", "Fri"],
  // Daylight saving ends Sun 4 Apr 2027 (3am → 2am): before and after
  ["2027-04-03T23:59:59.999+11:00", "2027-04-04T00:00:00.000+11:00", "Sat", "Sun"],
  ["2027-04-04T23:59:59.999+10:00", "2027-04-05T00:00:00.000+10:00", "Sun", "Mon"],
  // Daylight saving starts Sun 3 Oct 2027 (2am → 3am): before and after
  ["2027-10-02T23:59:59.999+10:00", "2027-10-03T00:00:00.000+10:00", "Sat", "Sun"],
  ["2027-10-03T23:59:59.999+11:00", "2027-10-04T00:00:00.000+11:00", "Sun", "Mon"],
];

test("midnight: one millisecond before is still the old day, midnight is the new day", () => {
  for (const [before, after, from, to] of MIDNIGHTS) {
    const a = dayAt(before);
    const b = dayAt(after);
    assert.equal(a.weekday, from, before);
    assert.equal(b.weekday, to, after);
    assert.equal(a.title, PLAN.week[from].title);
    assert.equal(b.title, PLAN.week[to].title);
    assert.notEqual(a.key, b.key);
  }
});

test("daylight-saving Sundays stay Sunday all day, including the skipped and repeated hours", () => {
  for (const moment of [
    "2027-04-04T01:59:59+11:00", "2027-04-04T02:30:00+11:00", // first 2:30am…
    "2027-04-04T02:30:00+10:00", "2027-04-04T03:00:00+10:00", // …and the repeated one
    "2027-10-03T01:59:59+10:00", "2027-10-03T03:00:00+11:00", // 2am jumps straight to 3am
  ]) {
    assert.equal(dayAt(moment).weekday, "Sun", moment);
  }
});

test("gives Sydney's answer whatever time zone the phone itself is set to", () => {
  const moments = [...MIDNIGHTS.flatMap(([a, b]) => [a, b]), "2026-11-23T05:45:00+11:00", "2027-04-04T02:30:00+10:00"];
  const script = `
    const app = require(${JSON.stringify(path.join(ROOT, "app.js"))});
    const moments = ${JSON.stringify(moments)};
    process.stdout.write(JSON.stringify({
      offset: new Date("2026-11-23T00:00:00Z").getTimezoneOffset(),
      days: moments.map((m) => { const d = app.buildDay(new Date(m), app.PLAN); return [d.key, d.title, d.items.length]; }),
    }));`;
  const zones = ["Australia/Sydney", "UTC", "America/Los_Angeles", "Asia/Kolkata", "Pacific/Kiritimati", "Pacific/Pago_Pago"];
  const runs = zones.map((zone) => {
    const result = spawnSync(process.execPath, ["-e", script], { env: { ...process.env, TZ: zone }, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  });
  assert.equal(new Set(runs.map((r) => r.offset)).size, zones.length, "the six runs really were in six time zones");
  for (const run of runs) assert.deepEqual(run.days, runs[0].days);
  assert.deepEqual(runs[0].days.map((d) => d[0]), moments.map((m) => dayAt(m).key));
});

test("timeZone: null follows the phone's own zone instead", () => {
  const script = `
    const app = require(${JSON.stringify(path.join(ROOT, "app.js"))});
    const plan = { ...app.PLAN, timeZone: null };
    process.stdout.write(app.buildDay(new Date("2026-11-23T00:00:00+11:00"), plan).key);`;
  const result = spawnSync(process.execPath, ["-e", script], { env: { ...process.env, TZ: "America/Los_Angeles" }, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "2026-11-22"); // still Sunday morning in Los Angeles
});

test("the next date check is just after midnight, and never more than a minute away", () => {
  const wait = (iso) => app.msUntilNextCheck(new Date(iso), PLAN.timeZone);
  assert.equal(wait("2026-11-23T23:59:59.000+11:00"), 1250);
  assert.equal(wait("2026-11-23T23:59:30.000+11:00"), 30250);
  assert.equal(wait("2026-11-23T23:59:00.000+11:00"), 60000);
  assert.equal(wait("2026-11-23T12:00:00.000+11:00"), 60000);
  assert.equal(wait("2026-11-24T00:00:00.000+11:00"), 60000);
});

test("simulated open screen: the day flips within 250 ms after each midnight, DST weekends included", () => {
  const windows = [
    ["2026-11-22T21:00:00.000+11:00", ["2026-11-23T00:00:00+11:00", "2026-11-24T00:00:00+11:00", "2026-11-25T00:00:00+11:00"]],
    ["2027-04-02T21:00:17.123+11:00", ["2027-04-03T00:00:00+11:00", "2027-04-04T00:00:00+11:00", "2027-04-05T00:00:00+10:00"]],
    ["2027-10-01T21:00:59.999+10:00", ["2027-10-02T00:00:00+10:00", "2027-10-03T00:00:00+10:00", "2027-10-04T00:00:00+11:00"]],
  ];
  for (const [start, midnights] of windows) {
    let now = Date.parse(start);
    const end = now + 72 * 3600 * 1000;
    let key = dayAt(start).key;
    const flips = [];
    while (now < end) {
      const wait = app.msUntilNextCheck(new Date(now), PLAN.timeZone);
      assert.ok(wait > 0 && wait <= 60000, `wait of ${wait} ms`);
      now += wait; // the timer fires
      const next = app.buildDay(new Date(now), PLAN).key;
      if (next !== key) {
        flips.push(now);
        key = next;
      }
    }
    assert.equal(flips.length, midnights.length, start);
    flips.forEach((flip, i) => {
      const late = flip - Date.parse(midnights[i]);
      assert.ok(late >= 0 && late <= 250, `${midnights[i]}: flipped ${late} ms after midnight`);
    });
  }
});

/* --------------------------------------------------- track progression -- */

test("track repeats count whole weeks from the start Monday, never below the start or above the cap", () => {
  const track = { ...PLAN.track, firstWeek: "2026-11-23", startRepeats: 5, addPerWeek: 1, maxRepeats: 13 };
  const expected = [
    ["2026-11-16", 5], ["2026-11-22", 5], // before the start
    ["2026-11-23", 5], ["2026-11-29", 5], // all of week one, Monday to Sunday
    ["2026-11-30", 6], ["2026-12-06", 6],
    ["2026-12-07", 7], ["2027-01-11", 12],
    ["2027-01-18", 13], ["2027-01-25", 13], ["2030-01-01", 13], // capped
  ];
  for (const [date, repeats] of expected) assert.equal(app.trackRepeats(date, track), repeats, date);
});

test("week counting isn't thrown by daylight saving or New Year", () => {
  const uncapped = { ...PLAN.track, startRepeats: 1, addPerWeek: 1, maxRepeats: 1000 };
  const cases = [
    ["2027-03-29", "2027-04-04", 1], ["2027-03-29", "2027-04-05", 2], // DST ends
    ["2027-09-27", "2027-10-03", 1], ["2027-09-27", "2027-10-04", 2], // DST starts
    ["2026-12-28", "2027-01-03", 1], ["2026-12-28", "2027-01-04", 2], // New Year
    ["2026-11-23", "2027-11-22", 53], ["2026-11-23", "2028-02-28", 67], ["2026-11-23", "2028-03-06", 68], // leap day
  ];
  for (const [firstWeek, date, repeats] of cases) {
    assert.equal(app.trackRepeats(date, { ...uncapped, firstWeek }), repeats, `${firstWeek} → ${date}`);
  }
});

test("the track line shows the repeats for that date", () => {
  const monday = PLAN.week.Mon;
  if (!monday.run) return; // no run on Mondays any more
  const day = dayAt("2026-11-30T15:00:00+11:00");
  const repeats = app.trackRepeats("2026-11-30", PLAN.track);
  const track = day.items.find((i) => i.title.startsWith(`${trackEntry.title} · `));
  assert.equal(track.title, `${trackEntry.title} · ${repeats} × ${PLAN.track.distance}`);
});

/* ---------------------------------------------------------- steady run -- */

// Ben's steady run (5 Dec 2026): 5.0 km in 30:00 in the week of Mon 7 Dec 2026, then +400 m and
// +1 minute each week, ending at 7.0 km in 35:00 in week 6 and staying there.
const STEADY = { firstWeek: "2026-12-07", startKm: 5, startMinutes: 30, addKm: 0.4, addMinutes: 1, endKm: 7, note: "zone 2/3" };
const STEADY_PLAN = {
  ...PLAN,
  week: { ...PLAN.week, Tue: { title: "Laps", run: "90 s per 400 m" }, Thu: { title: "Steady run", steady: true } },
  steady: STEADY,
  trainingDay: [
    { time: "6:30am", title: "Track", track: true },
    { time: "6:30am", title: "Run", steady: true },
    { time: "8:30am", title: "Breakfast" },
  ],
};

test("the steady run grows week by week, then stays at its end distance and time", () => {
  const expected = [
    ["2026-12-07", 5000, 1800], // week 1, its Monday
    ["2026-12-10", 5000, 1800], // week 1, Thursday
    ["2026-12-13", 5000, 1800], // week 1, Sunday
    ["2026-12-14", 5400, 1860], // week 2 starts on Monday
    ["2026-12-17", 5400, 1860],
    ["2026-12-24", 5800, 1920],
    ["2026-12-31", 6200, 1980],
    ["2027-01-07", 6600, 2040],
    ["2027-01-14", 7000, 2100], // week 6: the end
    ["2027-01-21", 7000, 2100], // and it stays there
    ["2027-12-30", 7000, 2100],
    ["2026-12-03", 5000, 1800], // before the first week: the start
  ];
  for (const [date, meters, seconds] of expected) {
    const target = app.steadyTarget(date, STEADY);
    assert.deepEqual([target.meters, target.seconds], [meters, seconds], date);
  }
  assert.equal(app.steadyTarget("2026-12-17", STEADY).paceSeconds, 344, "5.4 km in 31:00 is 5:44/km");
  // No weekly step: it never moves. An end below the start: it stays at the start.
  assert.equal(app.steadyTarget("2027-06-01", { ...STEADY, addKm: 0 }).meters, 5000);
  assert.equal(app.steadyTarget("2027-06-01", { ...STEADY, addKm: 0 }).seconds, 1800);
  assert.equal(app.steadyTarget("2027-06-01", { ...STEADY, endKm: 3 }).meters, 5000);
});

test("a steady-run day shows that week's target, with no laps; a lap day is unchanged", () => {
  const shown = [
    ["2026-12-10", "Run · 5.0 km in 30:00", "6:00/km · zone 2/3"],
    ["2026-12-17", "Run · 5.4 km in 31:00", "5:44/km · zone 2/3"],
    ["2026-12-24", "Run · 5.8 km in 32:00", "5:31/km · zone 2/3"],
    ["2026-12-31", "Run · 6.2 km in 33:00", "5:19/km · zone 2/3"],
    ["2027-01-07", "Run · 6.6 km in 34:00", "5:09/km · zone 2/3"],
    ["2027-01-14", "Run · 7.0 km in 35:00", "5:00/km · zone 2/3"],
    ["2027-01-21", "Run · 7.0 km in 35:00", "5:00/km · zone 2/3"],
  ];
  for (const [date, title, detail] of shown) {
    const thu = dayAt(`${date}T12:00:00+11:00`, STEADY_PLAN);
    assert.deepEqual(thu.items.map((i) => i.title), [title, "Breakfast"], date);
    assert.equal(thu.items[0].detail, detail, date);
    assert.equal(thu.items.some((i) => i.track), false, "no lap buttons");
    assert.doesNotMatch(thu.items[0].title, /×/, "no × 400 m");
    assert.equal("laps" in app.summarize(thu, new Set(), null), false, "the log keeps no laps for it");
  }
  const tue = dayAt("2026-12-15T12:00:00+11:00", STEADY_PLAN);
  assert.equal(tue.items[0].title, `Track · ${app.trackRepeats("2026-12-15", PLAN.track)} × ${PLAN.track.distance}`);
  assert.ok(tue.items[0].track, "Tuesday keeps its lap buttons");
  assert.equal(tue.items.some((i) => i.steady), false);
});

test("a steady session set to the pool shows its pace per 100 m, and its line is never the day's swim", () => {
  const pool = {
    ...STEADY_PLAN,
    week: { ...STEADY_PLAN.week, Thu: { title: "Steady swim", steady: true } },
    steady: { firstWeek: "2026-12-07", startKm: 1, startMinutes: 25, addKm: 0.1, addMinutes: 5, endKm: 2, note: "zone 3", pool: true },
    trainingDay: STEADY_PLAN.trainingDay.map((e) => (e.steady ? { ...e, title: "Swim" } : e)),
  };
  const thu = dayAt("2026-12-10T12:00:00+11:00", pool);
  assert.equal(thu.items[0].title, "Swim · 1.0 km in 25:00");
  assert.equal(thu.items[0].detail, "2:30/100 m · zone 3");
  const next = dayAt("2026-12-17T12:00:00+11:00", pool);
  assert.equal(next.items[0].title, "Swim · 1.1 km in 30:00");
  assert.equal(next.items[0].detail, "2:44/100 m · zone 3");
  // A day with nothing planned stays a rest day even though the steady line is named "Swim".
  const rest = { ...pool, week: { ...pool.week, Wed: { title: "Rest" } }, trainingDay: pool.trainingDay.map((e) => (e.steady ? { ...e, days: ["Wed", "Thu"] } : e)) };
  assert.equal(dayAt("2026-12-09T12:00:00+11:00", rest).items.some((i) => i.steady), false);
  assert.deepEqual(dayAt("2026-12-09T12:00:00+11:00", rest).items.map((i) => i.title), dayAt("2026-12-09T12:00:00+11:00", { ...rest, trainingDay: rest.trainingDay.filter((e) => !e.steady) }).items.map((i) => i.title));
});

// The real plan is edited from Frank, so this checks only what must hold whatever it says.
test("the real plan: a day is laps or the steady run, never both", () => {
  for (let i = 0; i < 7; i++) {
    const day = app.buildDay(new Date(Date.parse("2026-12-14T12:00:00+11:00") + i * 86400000), PLAN);
    assert.ok(!(day.items.some((x) => x.track) && day.items.some((x) => x.steady)), `${day.weekday}: laps and the steady run on one day`);
    for (const item of day.items.filter((x) => x.steady)) assert.match(item.detail, PLAN.steady.pool === true ? /^\d+:\d\d\/100 m/ : /^\d+:\d\d\/km/, `${day.weekday}: the pace`);
  }
});

test("a steady-run day with nothing else is still a training day; without the steady block it is ignored", () => {
  const thu = dayAt("2026-12-10T12:00:00+11:00", STEADY_PLAN);
  assert.equal(thu.note, PLAN.trainingNote);
  const { steady: _gone, ...noBlock } = STEADY_PLAN;
  const rest = dayAt("2026-12-10T12:00:00+11:00", { ...noBlock, restDay: [{ time: "8am", title: "Breakfast" }] });
  assert.deepEqual(rest.items.map((i) => i.title), ["Breakfast"]);
});

/* --------------------------------------------------------------- ticks -- */

test("tapping toggles an item; tapping Gym ticks or clears all its exercises", () => {
  const day = dayAt("2026-11-23T07:00:00+11:00");
  const gym = day.items.find((i) => i.children);
  const leaf = day.items.find((i) => !i.children);
  let ticks = new Set();

  ticks = app.toggle(ticks, day, leaf.id);
  assert.equal(app.tickState(leaf, ticks), true);
  ticks = app.toggle(ticks, day, leaf.id);
  assert.equal(app.tickState(leaf, ticks), false);

  ticks = app.toggle(ticks, day, gym.children[0].id);
  assert.equal(app.tickState(gym, ticks), "mixed");
  ticks = app.toggle(ticks, day, gym.id); // partly done → all done
  assert.equal(app.tickState(gym, ticks), true);
  assert.ok(gym.children.every((c) => ticks.has(c.id)));
  ticks = app.toggle(ticks, day, gym.id); // all done → none
  assert.equal(app.tickState(gym, ticks), false);
  assert.equal(ticks.size, 0, "Gym itself is never stored, only its exercises");

  assert.deepEqual([...app.toggle(ticks, day, "no-such-item")], []);
});

test("progress counts each exercise and each other item once", () => {
  const day = dayAt("2026-11-23T07:00:00+11:00");
  const leaves = day.items.flatMap((i) => (i.children ? i.children : [i]));
  let ticks = new Set();
  assert.deepEqual(app.progressOf(day, ticks), { done: 0, total: leaves.length });
  ticks = app.toggle(ticks, day, day.items.find((i) => i.children).id);
  ticks = app.toggle(ticks, day, leaves[0].id);
  const gymSize = day.items.find((i) => i.children).children.length;
  assert.deepEqual(app.progressOf(day, ticks), { done: gymSize + 1, total: leaves.length });
});

test("ticks are saved per date: a new day starts empty and old days are kept for the log", () => {
  const storage = app.memoryStorage();
  storage.setItem("some-other-app", "keep me");
  const store = app.createStore(storage);

  store.save("2026-11-23", new Set(["snack", "gym/lat-pulldown"]));
  assert.deepEqual([...store.load("2026-11-23")].sort(), ["gym/lat-pulldown", "snack"]);
  assert.equal(store.load("2026-11-24").size, 0, "the next day starts empty");
  assert.deepEqual([...store.load("2026-11-23")].sort(), ["gym/lat-pulldown", "snack"], "yesterday is still there");

  store.saveRecord("2026-11-23", { title: "Pull + run", done: 2, total: 14, laps: 5, distance: "400 m" });
  store.saveRecord("2026-11-25", { title: "Rest", done: 5, total: 5 });
  assert.deepEqual(Object.keys(store.records()).sort(), ["2026-11-23", "2026-11-25"]);
  assert.equal(storage.getItem("some-other-app"), "keep me", "nothing else is touched");
});

test("the day's record: done/total, and laps on track days (plan's number unless changed)", () => {
  // Its own small plan, so this keeps working whatever the real plan says (even with no run days).
  const plan = {
    ...PLAN,
    week: { ...PLAN.week, Mon: { title: "Gym + run", workout: "test", run: "test pace" }, Tue: { title: "Gym", workout: "test" } },
    workouts: { test: [["Exercise A", "3 × 5"], ["Exercise B", "2 × 8"]] },
    trainingDay: [{ time: "6:00am", title: "Gym", gym: true }, { time: "After uni", title: "Track", track: true }, { time: "10:00pm", title: "Sleep" }],
  };
  const monday = dayAt("2026-11-23T07:00:00+11:00", plan);
  const leaves = monday.items.flatMap((i) => (i.children ? i.children : [i]));
  const all = new Set(leaves.map((i) => i.id));
  const planned = monday.items.find((i) => i.track).track.repeats;

  assert.deepEqual(app.summarize(monday, new Set(), null),
    { title: monday.title, done: 0, total: leaves.length, laps: planned, distance: PLAN.track.distance });
  assert.equal(app.summarize(monday, all, 7).laps, 7, "laps actually run are kept");
  assert.equal(app.summarize(monday, all, 7).done, leaves.length);

  const tuesday = dayAt("2026-11-24T07:00:00+11:00", plan);
  assert.equal("laps" in app.summarize(tuesday, new Set(), null), false, "no laps on days without a run");

  assert.equal(app.clampLaps(0), 1);
  assert.equal(app.clampLaps(6), 6);
  assert.equal(app.clampLaps(99), 40);
  const track = monday.items.find((i) => i.track);
  assert.equal(app.trackTitle(track, 6), `${track.track.label} · 6 × ${PLAN.track.distance}`);
});

test("the log lists every day from the first one used to today, newest first, ticked when all done", () => {
  const records = {
    "2026-11-23": { title: "Pull + run", done: 14, total: 14, laps: 6, distance: "400 m" },
    "2026-11-25": { title: "Rest", done: 3, total: 5 },
    "2026-12-31": { title: "Push + run", done: 1, total: 14 }, // a future date never shows
  };
  const entries = app.logEntries(records, "2026-11-26", PLAN);
  assert.deepEqual(entries.map((e) => e.key), ["2026-11-26", "2026-11-25", "2026-11-24", "2026-11-23"]);
  assert.deepEqual(entries.map((e) => e.label), ["Thu 26 Nov", "Wed 25 Nov", "Tue 24 Nov", "Mon 23 Nov"]);
  assert.equal(entries[0].isToday, true);
  assert.equal(entries[0].title, PLAN.week.Thu.title, "a day with no record shows the planned session");
  assert.equal(entries[0].complete, false);
  assert.equal(entries[2].total, 0, "a day the app wasn't used is empty");
  assert.equal(entries[1].complete, false);
  assert.deepEqual([entries[3].complete, entries[3].laps], [true, 6], "all done → tick; laps kept");

  assert.deepEqual(app.logEntries({}, "2026-11-23", PLAN).map((e) => e.key), ["2026-11-23"], "first day: just today");
});

test("broken or blocked storage never stops the app", () => {
  const storage = app.memoryStorage();
  storage.setItem(`${app.STORE_PREFIX}2026-11-23`, "{not json");
  assert.equal(app.createStore(storage).load("2026-11-23").size, 0);
  storage.setItem(`${app.STORE_PREFIX}2026-11-24`, '{"an":"object"}');
  assert.equal(app.createStore(storage).load("2026-11-24").size, 0);

  const fail = () => { throw new Error("blocked"); };
  const blocked = app.createStore({ get length() { return fail(); }, key: fail, getItem: fail, setItem: fail, removeItem: fail });
  assert.equal(blocked.load("2026-11-23").size, 0);
  assert.doesNotThrow(() => blocked.save("2026-11-23", new Set(["snack"])));
  assert.doesNotThrow(() => blocked.saveRecord("2026-11-23", { title: "x", done: 0, total: 1 }));
  assert.equal(blocked.loadRecord("2026-11-23"), null);
  assert.deepEqual(blocked.records(), {});
});

/* ------------------------------------------------------ plan is sound -- */

test("the plan is complete: seven days, real workouts, unique ids", () => {
  assert.deepEqual(Object.keys(PLAN.week).sort(), ["Fri", "Mon", "Sat", "Sun", "Thu", "Tue", "Wed"]);
  for (const [name, day] of Object.entries(PLAN.week)) {
    assert.ok(day.title, `${name} needs a title`);
    if (day.workout) assert.ok(Array.isArray(PLAN.workouts[day.workout]), `${name}: no workout called "${day.workout}"`);
  }
  for (const [name, exercises] of Object.entries(PLAN.workouts)) {
    for (const exercise of exercises) {
      assert.equal(exercise.length, 2, `${name}: each line is [exercise, sets]`);
      assert.ok(exercise[0] && exercise[1], `${name}: empty exercise or sets`);
    }
  }
  for (const [date] of FIRST_WEEK) {
    const day = dayAt(`${date}T12:00:00+11:00`);
    const ids = day.items.flatMap((i) => [i.id, ...(i.children || []).map((c) => c.id)]);
    assert.equal(new Set(ids).size, ids.length, `${date}: duplicate ids`);
  }
});

/* ------------------------------------------------- the shipped files -- */

test("there is no route to another day: no links, address tricks, history, swipes or menus", () => {
  const html = read("index.html");
  const js = read("app.js");
  assert.doesNotMatch(html, /<a[\s>]/i, "links");
  assert.doesNotMatch(html, /<(nav|select|input|form|iframe|dialog)[\s>]/i, "navigation, menus or settings");
  const banned = [
    [/location\.(search|hash|pathname)|location\.href\s*=|URLSearchParams/, "reading or changing the address"],
    [/history\.|popstate|hashchange/, "browser history"],
    [/addEventListener\(\s*["'](touch\w+|pointer\w+|wheel|key\w+|swipe\w*)["']/, "swipe or key handling"],
    [/createElement\(\s*["'](a|select|input|nav)["']|el\(\s*["'](a|select|input|nav)["']/, "links, menus or inputs"],
  ];
  for (const [pattern, what] of banned) assert.doesNotMatch(js, pattern, what);
  assert.match(read("sw.js"), /request\.mode === "navigate"[^\n]*\n\s*event\.respondWith\(page\(\)\)/,
    "every page address gets the same single page");
});

test("home-screen app wiring: manifest, icons, iOS tags, safe areas, offline files, fonts", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  const pngSize = (file) => {
    const bytes = fs.readFileSync(path.join(ROOT, file));
    return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
  };
  for (const icon of manifest.icons) assert.equal(pngSize(icon.src), icon.sizes, icon.src);

  const html = read("index.html");
  assert.match(html, /<meta name="apple-mobile-web-app-capable" content="yes">/);
  assert.match(html, /<link rel="apple-touch-icon" href="icons\/apple-touch-icon\.png">/);
  assert.equal(pngSize("icons/apple-touch-icon.png"), "180x180");
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /<link rel="manifest" href="manifest\.json">/);
  for (const side of ["top", "right", "bottom", "left"]) assert.match(read("styles.css"), new RegExp(`env\\(safe-area-inset-${side}`));

  const sw = read("sw.js");
  const appFiles = [...sw.match(/const APP_FILES = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  for (const file of ["index.html", "styles.css", "app.js", "manifest.json", "icons/apple-touch-icon.png"]) {
    assert.ok(appFiles.includes(file), `${file} is saved for offline use`);
  }
  for (const file of appFiles) if (file !== "./") assert.ok(fs.existsSync(path.join(ROOT, file)), `${file} exists`);

  const fontInSw = sw.match(/const FONT_CSS = "([^"]+)"/)[1];
  assert.ok(html.includes(`<link rel="stylesheet" href="${fontInSw}">`), "index.html and sw.js use the same font address");
});

test("plan.js is plain data: strict JSON between the markers, the same plan the app uses", () => {
  const text = read("plan.js");
  const lines = text.split("\n");
  assert.match(lines[0], /^\/\/ .*Frank.*JSON/, "first line is the explanatory comment");
  assert.doesNotMatch(lines[0], /\/\*(PLAN|END)\*\//, "the comment never contains the markers themselves");
  assert.equal(text.split("/*PLAN*/").length, 2, "exactly one start marker");
  assert.equal(text.split("/*END*/").length, 2, "exactly one end marker");
  const match = text.match(/\/\*PLAN\*\/([\s\S]*)\/\*END\*\//);
  assert.ok(match, "plan.js has /*PLAN*/ … /*END*/ markers");
  const plan = JSON.parse(match[1]);
  assert.deepEqual(app.PLAN, plan, "app.PLAN equals the JSON in plan.js");
  // Frank writes the plan back with JSON.stringify(plan, null, 2): that must give the same file.
  const rewritten = `${lines[0]}\nglobalThis.TODAY_PLAN = /*PLAN*/${JSON.stringify(plan, null, 2)}/*END*/;\n`;
  assert.equal(text, rewritten, "plan.js is exactly what a rewrite produces");

  const html = read("index.html");
  assert.ok(html.indexOf('<script src="plan.js" defer>') > -1, "index.html loads plan.js");
  assert.ok(html.indexOf('<script src="plan.js"') < html.indexOf('<script src="app.js"'), "plan.js loads before app.js");
  const sw = read("sw.js");
  assert.match(sw, /const APP_FILES = \[[\s\S]*"plan\.js"[\s\S]*\];/, "plan.js is saved for offline use");
  assert.match(sw, /for \(const file of \[[^\]]*"plan\.js"/, "plan.js gets a fingerprint like app.js");
});

test("a swim-only day is a training day: its Swim line shows, with no gym and no sets note", () => {
  const plan = {
    ...PLAN,
    week: { ...PLAN.week, Wed: { title: "Swim 1km" }, Thu: { title: "Rest" } },
    trainingDay: [
      { time: "6:30am", title: "Gym", gym: true },
      { time: "7:30am", title: "Swim", detail: "1 hour easy", days: ["Wed"] },
      { time: "8:30am", title: "Breakfast" },
    ],
    restDay: [{ time: "8am", title: "Breakfast" }],
  };
  const wed = dayAt("2026-12-02T12:00:00+11:00", plan);
  assert.deepEqual(wed.items.map((i) => i.title), ["Swim", "Breakfast"]);
  assert.equal(wed.items[0].detail, "1 hour easy");
  assert.equal(wed.note, "");
  const thu = dayAt("2026-12-03T12:00:00+11:00", plan);
  assert.deepEqual(thu.items.map((i) => i.time), ["8am"]);
});
