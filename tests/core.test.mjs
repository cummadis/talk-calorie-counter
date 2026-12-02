// Checks that the calorie model in index.html behaves the way the published studies describe.
// Run with: node --test tests/core.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const core = html.split("/*CORE*/")[1].split("/*ENDCORE*/")[0];
const { analyze, restingPerHour } = new Function(core + "; return { analyze, restingPerHour };")();

// Synthetic loudness track: speech is a sine wave in dB (one peak per syllable) with a short pause every 3.2 s.
function clip(segments, seed = 1) {
  const dt = 0.02;
  let s = seed;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const db = [];
  for (const [kind, sec, level = -28, rate = 4.5] of segments) {
    const n = Math.round(sec / dt);
    for (let i = 0; i < n; i++) {
      const t = i * dt;
      if (kind === "quiet" || t % 3.2 > 2.8) db.push(-62 + (rnd() - 0.5) * 3);
      else db.push(level + 5 * Math.sin(2 * Math.PI * rate * t) + (rnd() - 0.5) * 2);
    }
  }
  return { db: Float32Array.from(db), dt };
}
const run = (c, calib = null, kg = 70) => analyze(c.db, c.dt, calib, kg);
const perSecond = (r) => r.kcal / r.voicedSec;

// Calibrate on 60 s of normal speech, as a user would.
const normal = clip([["quiet", 3], ["you", 60]]);
const n0 = run(normal);
const calib = { v: 2, level: n0.comfort, peak: n0.peak, rate: n0.meanRate };
const base = run(normal, calib);

test("silence burns nothing extra", () => {
  const r = run(clip([["quiet", 60]]));
  assert.equal(r.ok, false);
  assert.equal(r.kcal, 0);
});

test("normal speech costs about 0.25 MET", () => {
  const expected = 70 * 0.25 * base.voicedSec / 3600;
  assert.ok(Math.abs(base.kcal / expected - 1) < 0.15, `got ${base.kcal}, expected about ${expected}`);
});

test("calories scale with body weight", () => {
  const r = run(normal, calib, 140);
  assert.ok(Math.abs(r.kcal / base.kcal - 2) < 1e-9);
});

test("louder than normal costs more (Russell et al. 1998)", () => {
  const loud = run(clip([["quiet", 3], ["you", 60, -20]]), calib);
  assert.ok(perSecond(loud) / perSecond(base) > 1.5, `ratio ${perSecond(loud) / perSecond(base)}`);
});

test("quieter than normal also costs more: the curve is U-shaped", () => {
  const soft = run(clip([["quiet", 3], ["you", 60, -34]]), calib);
  assert.ok(perSecond(soft) / perSecond(base) > 1.1, `ratio ${perSecond(soft) / perSecond(base)}`);
});

test("faster speech costs more (Moon and Lindblom 2003)", () => {
  const fast = run(clip([["quiet", 3], ["you", 60, -28, 7]]), calib);
  assert.ok(fast.meanR > 1.2, `pace factor ${fast.meanR}`);
  assert.ok(perSecond(fast) > perSecond(base));
});

test("loudness factor is capped at 2.5", () => {
  const shout = run(clip([["quiet", 3], ["you", 60, 5]]), calib);
  assert.ok(shout.meanL <= 2.5 + 1e-9);
});

test("a quieter, farther voice is not counted as you", () => {
  const r = run(clip([["quiet", 3], ["you", 32], ["other", 32, -46]]));
  const yourSpeech = 32 * (2.8 / 3.2);
  assert.ok(Math.abs(r.voicedSec - yourSpeech) < 3, `counted ${r.voicedSec} s, expected about ${yourSpeech} s`);
});

// Real speech swings far more than the smooth test signal above, so check a wide, peaky signal too.
test("your normal voice reads as normal even when syllables are peaky", () => {
  const dt = 0.02, db = [];
  for (let i = 0; i < 3000; i++) {
    const t = i * dt;
    const env = (0.55 + 0.45 * Math.sin(2 * Math.PI * 4.5 * t)) ** 2;
    db.push(t % 3.2 > 2.8 ? -70 : -20 + 20 * Math.log10(Math.max(env, 1e-3)));
  }
  const r = analyze(Float32Array.from(db), dt, null, 70);
  assert.ok(Math.abs(r.meanL - 1) < 0.1, `loudness factor ${r.meanL}`);
});

test("without sex, age and height, resting rate is 1 kcal per kg per hour", () => {
  assert.deepEqual(restingPerHour(70, "", NaN, NaN), { perHour: 70, personal: false });
});

test("resting rate follows Mifflin-St Jeor and falls with age", () => {
  const young = restingPerHour(70, "m", 30, 178);
  const older = restingPerHour(70, "f", 70, 160);
  assert.ok(Math.abs(young.perHour - (700 + 1112.5 - 150 + 5) / 24) < 1e-9);
  assert.ok(Math.abs(older.perHour - (700 + 1000 - 350 - 161) / 24) < 1e-9);
  assert.ok(restingPerHour(70, "m", 70, 178).perHour < young.perHour);
});
