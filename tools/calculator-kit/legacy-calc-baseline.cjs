'use strict';

// Singapore MOM Employment Pass (EP) & COMPASS 40-point assessment model.
// Covers 2025-2026 active thresholds and Jan 2027+ upcoming MOM schedule.
// Note: Official MOM C1 benchmarks vary by exact SSIC subsector and birth year;
// this model uses published MOM anchor points (ages 23, 30, 45+) with linear interpolation.

const COMPASS_PASS_SCORE = 40;
const COMPASS_EXEMPT_SALARY = 22500;

const STAGE1_FLOORS = Object.freeze({
  '2025-2026': Object.freeze({
    general: Object.freeze({ min23: 5600, max45: 10700 }),
    finance: Object.freeze({ min23: 6200, max45: 11800 })
  }),
  '2027+': Object.freeze({
    general: Object.freeze({ min23: 6000, max45: 11500 }),
    finance: Object.freeze({ min23: 6600, max45: 12700 })
  })
});

// C1 benchmarks: [age23, age30, age45] for 65th percentile (10 pts) and 90th percentile (20 pts).
const C1_BENCHMARKS = Object.freeze({
  '2025-2026': Object.freeze({
    ict: Object.freeze({ p65: [6939, 8971, 9430], p90: [9778, 13959, 17937] }),
    finance: Object.freeze({ p65: [7680, 11500, 19688], p90: [10957, 17472, 31432] }),
    prof: Object.freeze({ p65: [6175, 8007, 9214], p90: [9589, 13873, 18440] }),
    wholesale: Object.freeze({ p65: [5749, 7324, 8012], p90: [8511, 11168, 14310] }),
    manufacturing: Object.freeze({ p65: [5640, 7105, 7902], p90: [8020, 10612, 13440] }),
    other: Object.freeze({ p65: [5352, 6800, 7800], p90: [7106, 9800, 13200] })
  }),
  '2027+': Object.freeze({
    ict: Object.freeze({ p65: [7033, 9226, 9881], p90: [9968, 14204, 17041] }),
    finance: Object.freeze({ p65: [8000, 12100, 20600], p90: [11500, 18300, 32600] }),
    prof: Object.freeze({ p65: [6500, 8283, 9510], p90: [9693, 14316, 18102] }),
    wholesale: Object.freeze({ p65: [5904, 7629, 8350], p90: [8530, 11492, 14642] }),
    manufacturing: Object.freeze({ p65: [5810, 7362, 8120], p90: [8250, 10916, 13850] }),
    other: Object.freeze({ p65: [5636, 7150, 8200], p90: [7624, 10300, 13800] })
  })
});

const SECTORS = Object.freeze(['ict', 'finance', 'prof', 'wholesale', 'manufacturing', 'other']);
const C2_OPTIONS = Object.freeze(['none', 'degree', 'top']);
const C3_OPTIONS = Object.freeze(['small', 'lt5', '5to24', '25to32', 'gte33']);
const C4_OPTIONS = Object.freeze(['small', 'p50', 'p20', 'lt20']);
const SCHEDULES = Object.freeze(['2025-2026', '2027+']);

function clampNum(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeInput(raw = {}) {
  const schedule = SCHEDULES.includes(raw.schedule) ? raw.schedule : '2025-2026';
  const sector = SECTORS.includes(raw.sector) ? raw.sector : 'ict';
  const age = Math.round(clampNum(raw.age, 20, 65, 30));
  const salary = Math.round(clampNum(raw.salary, 1000, 50000, 9500));
  const c2 = C2_OPTIONS.includes(raw.c2) ? raw.c2 : 'degree';
  const c3 = C3_OPTIONS.includes(raw.c3) ? raw.c3 : 'lt5';
  const c4 = C4_OPTIONS.includes(raw.c4) ? raw.c4 : 'p50';
  const c5Sol = Boolean(raw.c5Sol);
  const c6Sep = Boolean(raw.c6Sep);
  return { schedule, sector, age, salary, c2, c3, c4, c5Sol, c6Sep };
}

function getStage1Floor(age, sector, schedule = '2025-2026') {
  const cfg = STAGE1_FLOORS[schedule] || STAGE1_FLOORS['2025-2026'];
  const band = sector === 'finance' ? cfg.finance : cfg.general;
  const clampedAge = Math.min(45, Math.max(23, age));
  return Math.round(band.min23 + ((clampedAge - 23) / 22) * (band.max45 - band.min23));
}

function interpolateBenchmark(anchors, age) {
  const [a23, a30, a45] = anchors;
  if (age <= 23) return a23;
  if (age >= 45) return a45;
  if (age <= 30) {
    return Math.round(a23 + ((age - 23) / 7) * (a30 - a23));
  }
  return Math.round(a30 + ((age - 30) / 15) * (a45 - a30));
}

function getC1Benchmarks(age, sector, schedule = '2025-2026') {
  const table = (C1_BENCHMARKS[schedule] || C1_BENCHMARKS['2025-2026'])[sector] || C1_BENCHMARKS['2025-2026'].ict;
  return {
    p65: interpolateBenchmark(table.p65, age),
    p90: interpolateBenchmark(table.p90, age)
  };
}

function evaluateCompass(raw = {}) {
  const cfg = normalizeInput(raw);
  const stage1Floor = getStage1Floor(cfg.age, cfg.sector, cfg.schedule);
  const stage1Met = cfg.salary >= stage1Floor;
  const stage1Delta = cfg.salary - stage1Floor;
  const isCompassExempt = cfg.salary >= COMPASS_EXEMPT_SALARY;

  const benchmarks = getC1Benchmarks(cfg.age, cfg.sector, cfg.schedule);
  const c1 = cfg.salary >= benchmarks.p90 ? 20 : cfg.salary >= benchmarks.p65 ? 10 : 0;

  const c2 = cfg.c2 === 'top' ? 20 : cfg.c2 === 'degree' ? 10 : 0;
  const c3 = cfg.c3 === 'lt5' ? 20 : (cfg.c3 === 'small' || cfg.c3 === '5to24') ? 10 : 0;
  const c4 = cfg.c4 === 'p50' ? 20 : (cfg.c4 === 'small' || cfg.c4 === 'p20') ? 10 : 0;

  // MOM rule: C5 SOL awards +20 pts, reduced to +10 pts if applicant's nationality >= 1/3 (33.3%) of firm PMETs.
  const c5Capped = cfg.c3 === 'gte33';
  const c5 = cfg.c5Sol ? (c5Capped ? 10 : 20) : 0;
  const c6 = cfg.c6Sep ? 10 : 0;

  const foundational = c1 + c2 + c3 + c4;
  const bonus = c5 + c6;
  const total = foundational + bonus;
  const pointsShort = Math.max(0, COMPASS_PASS_SCORE - total);

  let status = 'fail';
  if (!stage1Met) {
    status = 'fail_stage1';
  } else if (isCompassExempt) {
    status = 'exempt';
  } else if (total >= COMPASS_PASS_SCORE) {
    status = 'pass';
  } else if (total >= 30) {
    status = 'near';
  } else {
    status = 'fail';
  }

  return {
    config: cfg,
    stage1Floor,
    stage1Met,
    stage1Delta,
    isCompassExempt,
    benchmarks,
    gapToC1Ten: Math.max(0, benchmarks.p65 - cfg.salary),
    gapToC1Twenty: Math.max(0, benchmarks.p90 - cfg.salary),
    c5Capped,
    points: {
      c1,
      c2,
      c3,
      c4,
      c5,
      c6,
      foundational,
      bonus,
      total
    },
    passThreshold: COMPASS_PASS_SCORE,
    pointsShort,
    passed: stage1Met && (isCompassExempt || total >= COMPASS_PASS_SCORE),
    status
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    COMPASS_PASS_SCORE,
    COMPASS_EXEMPT_SALARY,
    SECTORS,
    C2_OPTIONS,
    C3_OPTIONS,
    C4_OPTIONS,
    SCHEDULES,
    normalizeInput,
    getStage1Floor,
    getC1Benchmarks,
    evaluateCompass
  };
}
