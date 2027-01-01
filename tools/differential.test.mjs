import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { toSafeIntegerOrThrow } from './calculator-kit/runtime/numeric.mjs';

const require = createRequire(import.meta.url);
const legacy = require('./calculator-kit/legacy-calc-baseline.cjs');
const facade = require('../calc.js');
const descriptor = JSON.parse(readFileSync(new URL('./calculator-kit/descriptor.json', import.meta.url), 'utf8'));
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));
const engine = createCalculatorEngine(descriptor);

function createPrng(seed = 20270101) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0);
    },
    int(min, max) {
      return min + (this.next() % (max - min + 1));
    },
    pick(arr) {
      return arr[this.next() % arr.length];
    }
  };
}

function projectKit(res) {
  const o = res.snapshot.outputs;
  const n = v => (typeof v === 'bigint' ? toSafeIntegerOrThrow(v) : v);
  return {
    stage1Floor: n(o.stage1Floor),
    stage1Met: Boolean(o.stage1Met),
    stage1Delta: n(o.stage1Delta),
    isCompassExempt: Boolean(o.isCompassExempt),
    c1P65: n(o.c1P65),
    c1P90: n(o.c1P90),
    gapToC1Ten: n(o.gapToC1Ten),
    gapToC1Twenty: n(o.gapToC1Twenty),
    c5Capped: Boolean(o.c5Capped),
    c1: n(o.c1),
    c2: n(o.c2),
    c3: n(o.c3),
    c4: n(o.c4),
    c5: n(o.c5),
    c6: n(o.c6),
    foundational: n(o.foundational),
    bonus: n(o.bonus),
    total: n(o.total),
    pointsShort: n(o.pointsShort),
    passed: Boolean(o.passed),
    status: String(o.status)
  };
}

function projectLegacy(r) {
  return {
    stage1Floor: r.stage1Floor,
    stage1Met: r.stage1Met,
    stage1Delta: r.stage1Delta,
    isCompassExempt: r.isCompassExempt,
    c1P65: r.benchmarks.p65,
    c1P90: r.benchmarks.p90,
    gapToC1Ten: r.gapToC1Ten,
    gapToC1Twenty: r.gapToC1Twenty,
    c5Capped: r.c5Capped,
    c1: r.points.c1,
    c2: r.points.c2,
    c3: r.points.c3,
    c4: r.points.c4,
    c5: r.points.c5,
    c6: r.points.c6,
    foundational: r.points.foundational,
    bonus: r.points.bonus,
    total: r.points.total,
    pointsShort: r.pointsShort,
    passed: r.passed,
    status: r.status
  };
}

test('three-way differential: >= 2,500 cases across legacy baseline x calculator-kit x independent oracles', () => {
  const rng = createPrng(20270101);
  const cases = [];

  // 1) All independent Oracle cases
  for (const oc of oracleDoc.cases) {
    cases.push({
      id: oc.id,
      evalDate: oc.evaluationDate || '2026-06-01',
      schedule: oc.ruleVersion === 'sg-ep-compass-2027-plus' ? '2027+' : '2025-2026',
      input: {
        sector: oc.input.sector,
        age: Number(oc.input.age),
        salary: Number(oc.input.salary),
        c2: oc.input.c2,
        c3: oc.input.c3,
        c4: oc.input.c4,
        c5Sol: Boolean(oc.input.c5Sol),
        c6Sep: Boolean(oc.input.c6Sep)
      },
      expected: oc.expected
    });
  }

  // 2) Exhaustive Stage 1 & C1 anchor sweep: all 6 sectors x 2 schedules x every age 20..65
  for (const schedule of legacy.SCHEDULES) {
    const evalDate = schedule === '2027+' ? '2027-01-01' : '2026-06-01';
    for (const sector of legacy.SECTORS) {
      for (let age = 20; age <= 65; age++) {
        const floor = legacy.getStage1Floor(age, sector, schedule);
        const bm = legacy.getC1Benchmarks(age, sector, schedule);
        for (const salary of [floor - 1, floor, bm.p65, bm.p90]) {
          cases.push({
            id: `grid-${schedule}-${sector}-${age}-${salary}`,
            evalDate,
            schedule,
            input: {
              sector,
              age,
              salary,
              c2: rng.pick(legacy.C2_OPTIONS),
              c3: rng.pick(legacy.C3_OPTIONS),
              c4: rng.pick(legacy.C4_OPTIONS),
              c5Sol: rng.int(0, 1) === 1,
              c6Sep: rng.int(0, 1) === 1
            }
          });
        }
      }
    }
  }

  // 3) Fixed-seed random legal inputs within legacy domain [20..65] x [1000..50000]
  for (let i = 0; i < 600; i++) {
    const schedule = rng.pick(legacy.SCHEDULES);
    cases.push({
      id: `rand-${i}`,
      evalDate: schedule === '2027+' ? '2027-01-01' : '2026-06-01',
      schedule,
      input: {
        sector: rng.pick(legacy.SECTORS),
        age: rng.int(20, 65),
        salary: rng.int(1000, 50000),
        c2: rng.pick(legacy.C2_OPTIONS),
        c3: rng.pick(legacy.C3_OPTIONS),
        c4: rng.pick(legacy.C4_OPTIONS),
        c5Sol: rng.int(0, 1) === 1,
        c6Sep: rng.int(0, 1) === 1
      }
    });
  }

  assert.ok(cases.length >= 2500, `Expected >= 2500 cases, got ${cases.length}`);

  let oracleVerified = 0;
  let legacyDomainMatched = 0;
  let improvedOutOfLegacyClamps = 0;

  for (const c of cases) {
    const rawForKit = {
      ...c.input,
      age: String(c.input.age),
      salary: String(c.input.salary)
    };
    const kitRes = engine.evaluate(rawForKit, { evaluationDate: c.evalDate });
    assert.equal(kitRes.actionsAllowed, true, `${c.id} failed evaluation: ${kitRes.reason}`);
    const kitOut = projectKit(kitRes);

    // Check facade parity against raw kit engine
    const facadeOut = projectLegacy(facade.evaluateCompass({ ...c.input, schedule: c.schedule }));
    assert.deepEqual(facadeOut, kitOut, `Facade drift on ${c.id}`);

    // Verify independent Oracle fields
    if (c.expected) {
      const rawOutputs = kitRes.snapshot.outputs;
      for (const [k, exp] of Object.entries(c.expected)) {
        const raw = rawOutputs[k];
        const got = typeof raw === 'bigint' ? raw.toString() : raw;
        assert.deepEqual(got, exp, `Oracle ${c.id} mismatch on ${k}: got ${got}, want ${exp}`);
      }
      oracleVerified++;
    }

    // Legacy comparison (explicitly track improved LAW-SPEC range 0..999 & age 18..19/66..70)
    const inLegacyRange = c.input.salary >= 1000 && c.input.salary <= 50000 && c.input.age >= 20 && c.input.age <= 65;
    const legOut = projectLegacy(legacy.evaluateCompass({ ...c.input, schedule: c.schedule }));
    if (inLegacyRange) {
      assert.deepEqual(kitOut, legOut, `Differential regression on ${c.id}`);
      legacyDomainMatched++;
    } else {
      improvedOutOfLegacyClamps++;
    }

    // Algebraic & domain invariants on every case
    assert.equal(kitOut.foundational, kitOut.c1 + kitOut.c2 + kitOut.c3 + kitOut.c4);
    assert.equal(kitOut.bonus, kitOut.c5 + kitOut.c6);
    assert.equal(kitOut.total, kitOut.foundational + kitOut.bonus);
    assert.equal(kitOut.stage1Delta, c.input.salary - kitOut.stage1Floor);
    assert.equal(kitOut.pointsShort, Math.max(0, 40 - kitOut.total));
    assert.equal(kitOut.passed, kitOut.stage1Met && (kitOut.isCompassExempt || kitOut.total >= 40));
  }

  assert.equal(oracleVerified, oracleDoc.cases.length);
  assert.ok(legacyDomainMatched >= 2500);
  assert.equal(improvedOutOfLegacyClamps, 1);
});

test('metamorphic & mutation guards: monotonicity, 2027 uplift, C5 cap, invalid retraction', () => {
  const base = { schedule: '2025-2026', sector: 'ict', age: 32, salary: 8000, c2: 'degree', c3: 'lt5', c4: 'p50', c5Sol: true, c6Sep: false };
  const rLow = facade.evaluateCompass(base);
  const rHigh = facade.evaluateCompass({ ...base, salary: 15000 });
  assert.ok(rHigh.points.c1 >= rLow.points.c1);
  assert.ok(rHigh.points.total >= rLow.points.total);

  const r2027 = facade.evaluateCompass({ ...base, schedule: '2027+' });
  assert.ok(r2027.stage1Floor > rLow.stage1Floor);

  const rCapped = facade.evaluateCompass({ ...base, c3: 'gte33' });
  assert.equal(rCapped.c5Capped, true);
  assert.equal(rCapped.points.c5, 10);
  assert.equal(rLow.points.c5, 20);

  // Strict invalid inputs must retract actionsAllowed
  for (const bad of [
    { ...base, salary: '' },
    { ...base, salary: '-1' },
    { ...base, salary: '9500.5' },
    { ...base, salary: '9,500' },
    { ...base, salary: '50001' },
    { ...base, age: '17' },
    { ...base, age: '71' },
    { ...base, age: '30.5' }
  ]) {
    assert.equal(facade.evaluateStrict(bad).ok, false);
  }

  // LAW_META matches descriptor LAW_META exactly
  for (const key of ['region', 'taxYear', 'effectiveFrom', 'effectiveTo', 'reviewDue', 'authority', 'officialUrl', 'timeZone']) {
    assert.equal(facade.LAW_META[key], descriptor.LAW_META[key], `LAW_META.${key} drift`);
  }
});

test('non-destructive state migration & bidirectional rollback drill', () => {
  const v1Initial = {
    schemaVersion: 1,
    schedule: '2025-2026',
    sector: 'finance',
    age: 34,
    salary: 14500,
    c2: 'top',
    c3: '5to24',
    c4: 'p50',
    c5Sol: true,
    c6Sep: false
  };
  const v2 = facade.transformV1ToV2(v1Initial);
  assert.equal(facade.validateStateV2(v2), true);
  assert.equal(v2.ruleSetId, 'sg-ep-compass-2025-2026');

  // Mutate in v2 -> project losslessly back to v1 -> edit in v1 -> re-upgrade to v2
  const v2Edited = { ...v2, salary: 35000, schedule: '2027+', ruleSetId: 'sg-ep-compass-2027-plus', c6Sep: true };
  assert.equal(facade.validateStateV2(v2Edited), true);
  const projected = facade.projectV2ToV1(v2Edited);
  assert.equal(projected.lossless, true);
  assert.deepEqual(projected.v1State, {
    schemaVersion: 1,
    schedule: '2027+',
    sector: 'finance',
    age: 34,
    salary: 35000,
    c2: 'top',
    c3: '5to24',
    c4: 'p50',
    c5Sol: true,
    c6Sep: true
  });

  const v1PostRollbackEdit = { ...projected.v1State, salary: 22500 };
  const reupgraded = facade.transformV1ToV2(v1PostRollbackEdit);
  assert.equal(facade.validateStateV2(reupgraded), true);
  assert.equal(reupgraded.salary, 22500);
  assert.equal(reupgraded.schedule, '2027+');
  assert.equal(reupgraded.ruleSetId, 'sg-ep-compass-2027-plus');

  // Corrupt v2 blocks lossy downgrade
  assert.equal(facade.projectV2ToV1({ schemaVersion: 2, salary: -5 }).lossless, false);
});

test('SG-COMPASS-CHECK-P2-001 slider step window anchors at 35000 without jumping to 24900', () => {
  const appCode = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const match = appCode.match(/function syncAmountRange[\s\S]*?\n\}/);
  assert.ok(match, 'syncAmountRange missing from app.js');
  const syncAmountRange = new Function(`${match[0]}; return syncAmountRange;`)();
  const range = { min: '0', max: '25000', step: '100', value: '9500' };
  syncAmountRange(range, 35000, 0, Math.min(50000, Math.max(25000, 35000 + 100)), 100);
  assert.equal(Number(range.value), 35000);
  assert.ok(Number(range.max) >= 35100);
  // Simulate stepping left by one tick (-100)
  const steppedDown = Number(range.value) - Number(range.step);
  assert.equal(steppedDown, 34900);
  syncAmountRange(range, steppedDown, 0, Math.min(50000, Math.max(25000, steppedDown + 100)), 100);
  assert.equal(Number(range.value), 34900);
  // Stepping right returns cleanly to 35000
  const steppedBack = Number(range.value) + Number(range.step);
  assert.equal(steppedBack, 35000);
});
