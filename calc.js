'use strict';

// Singapore MOM Employment Pass (EP) & COMPASS 40-point assessment facade.
// All calculation logic executes inside the compiled calculator-kit DAG engine
// (`calc-kit.js` + `calc-descriptor.js`); no duplicate formula arithmetic lives here.

const _calcKit = typeof CalculatorKit !== 'undefined'
  ? CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _calcDesc = typeof CalculatorDescriptor !== 'undefined'
  ? CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!_calcKit || !_calcDesc) {
  throw new Error('Missing calculator-kit runtime (calc-kit.js) or descriptor (calc-descriptor.js)');
}

const _engine = _calcKit.createCalculatorEngine(_calcDesc);

const LAW_META = Object.freeze({
  region: 'SG',
  jurisdiction: 'SG-MOM',
  taxYear: 2026,
  effectiveFrom: '2025-01-01',
  effectiveTo: '2026-12-31',
  reviewDue: '2027-01-01',
  authority: 'Ministry of Manpower (MOM), Singapore',
  officialUrl: 'https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility',
  timeZone: 'Asia/Singapore'
});

const COMPASS_PASS_SCORE = 40;
const COMPASS_EXEMPT_SALARY = 22500;
const SECTORS = Object.freeze(['ict', 'finance', 'prof', 'wholesale', 'manufacturing', 'other']);
const C2_OPTIONS = Object.freeze(['none', 'degree', 'top']);
const C3_OPTIONS = Object.freeze(['small', 'lt5', '5to24', '25to32', 'gte33']);
const C4_OPTIONS = Object.freeze(['small', 'p50', 'p20', 'lt20']);
const SCHEDULES = Object.freeze(['2025-2026', '2027+']);
const SCHEDULE_EVAL_DATES = Object.freeze({
  '2025-2026': '2026-06-01',
  '2027+': '2027-01-01'
});

function clampNum(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function toNum(v) {
  if (typeof v === 'bigint') return _calcKit.toSafeIntegerOrThrow(v);
  return v;
}

function normalizeInput(raw = {}) {
  const schedule = SCHEDULES.includes(raw.schedule) ? raw.schedule : '2025-2026';
  const sector = SECTORS.includes(raw.sector) ? raw.sector : 'ict';
  const age = Math.round(clampNum(raw.age, 18, 70, 30));
  const salary = Math.round(clampNum(raw.salary, 0, 50000, 9500));
  const c2 = C2_OPTIONS.includes(raw.c2) ? raw.c2 : 'degree';
  const c3 = C3_OPTIONS.includes(raw.c3) ? raw.c3 : 'lt5';
  const c4 = C4_OPTIONS.includes(raw.c4) ? raw.c4 : 'p50';
  const c5Sol = Boolean(raw.c5Sol);
  const c6Sep = Boolean(raw.c6Sep);
  return { schedule, sector, age, salary, c2, c3, c4, c5Sol, c6Sep };
}

function evalDateForSchedule(schedule) {
  return SCHEDULE_EVAL_DATES[schedule] || SCHEDULE_EVAL_DATES['2025-2026'];
}

function formatEvaluation(res, cfg) {
  const o = res.snapshot.outputs;
  return {
    config: cfg,
    ruleSetId: res.ruleSetId,
    evaluationDate: res.evaluationDate,
    stage1Floor: toNum(o.stage1Floor),
    stage1Met: Boolean(o.stage1Met),
    stage1Delta: toNum(o.stage1Delta),
    isCompassExempt: Boolean(o.isCompassExempt),
    benchmarks: {
      p65: toNum(o.c1P65),
      p90: toNum(o.c1P90)
    },
    gapToC1Ten: toNum(o.gapToC1Ten),
    gapToC1Twenty: toNum(o.gapToC1Twenty),
    c5Capped: Boolean(o.c5Capped),
    points: {
      c1: toNum(o.c1),
      c2: toNum(o.c2),
      c3: toNum(o.c3),
      c4: toNum(o.c4),
      c5: toNum(o.c5),
      c6: toNum(o.c6),
      foundational: toNum(o.foundational),
      bonus: toNum(o.bonus),
      total: toNum(o.total)
    },
    passThreshold: toNum(o.passThreshold),
    pointsShort: toNum(o.pointsShort),
    passed: Boolean(o.passed),
    status: String(o.status)
  };
}

function evaluateStrict(raw = {}) {
  const schedule = SCHEDULES.includes(raw.schedule) ? raw.schedule : '2025-2026';
  const evaluationDate = raw.evaluationDate || evalDateForSchedule(schedule);
  const res = _engine.evaluate({
    sector: raw.sector,
    age: raw.age === undefined ? undefined : String(raw.age),
    salary: raw.salary === undefined ? undefined : String(raw.salary),
    c2: raw.c2,
    c3: raw.c3,
    c4: raw.c4,
    c5Sol: raw.c5Sol,
    c6Sep: raw.c6Sep
  }, { evaluationDate });

  if (!res.actionsAllowed) {
    return {
      ok: false,
      actionsAllowed: false,
      status: res.status,
      errorField: res.errorField,
      reason: res.reason
    };
  }
  const cfg = {
    schedule,
    sector: String(raw.sector),
    age: Number(raw.age),
    salary: Number(raw.salary),
    c2: String(raw.c2),
    c3: String(raw.c3),
    c4: String(raw.c4),
    c5Sol: Boolean(raw.c5Sol),
    c6Sep: Boolean(raw.c6Sep)
  };
  return {
    ok: true,
    actionsAllowed: true,
    result: formatEvaluation(res, cfg)
  };
}

function evaluateCompass(raw = {}) {
  const cfg = normalizeInput(raw);
  const res = _engine.evaluate({
    sector: cfg.sector,
    age: String(cfg.age),
    salary: String(cfg.salary),
    c2: cfg.c2,
    c3: cfg.c3,
    c4: cfg.c4,
    c5Sol: cfg.c5Sol,
    c6Sep: cfg.c6Sep
  }, { evaluationDate: evalDateForSchedule(cfg.schedule) });

  if (!res.actionsAllowed) {
    throw new Error(`COMPASS evaluation failed: ${res.errorField || res.reason}`);
  }
  return formatEvaluation(res, cfg);
}

function getStage1Floor(age, sector, schedule = '2025-2026') {
  return evaluateCompass({ age, sector, schedule }).stage1Floor;
}

function getC1Benchmarks(age, sector, schedule = '2025-2026') {
  return evaluateCompass({ age, sector, schedule }).benchmarks;
}

function getReviewNotice(now = new Date()) {
  const notice = _calcKit.checkLawReviewDue(LAW_META, now);
  const reachedOrPast = Boolean(notice.due || (notice.localDate && notice.localDate >= LAW_META.reviewDue));
  return {
    due: reachedOrPast,
    overdue: Boolean(notice.due),
    localDate: notice.localDate,
    reviewDue: LAW_META.reviewDue
  };
}

// Non-destructive v1 <-> v2 state migration adapters for rollback safety
function transformV1ToV2(v1) {
  const norm = normalizeInput(v1 && typeof v1 === 'object' ? v1 : {});
  return {
    schemaVersion: 2,
    engineVersion: _calcKit.ENGINE_VERSION,
    ruleSetId: norm.schedule === '2027+' ? 'sg-ep-compass-2027-plus' : 'sg-ep-compass-2025-2026',
    ...norm
  };
}

function validateStateV2(doc) {
  if (!doc || typeof doc !== 'object' || doc.schemaVersion !== 2) return false;
  if (!SCHEDULES.includes(doc.schedule) || !SECTORS.includes(doc.sector)) return false;
  if (!C2_OPTIONS.includes(doc.c2) || !C3_OPTIONS.includes(doc.c3) || !C4_OPTIONS.includes(doc.c4)) return false;
  if (!Number.isInteger(doc.age) || doc.age < 18 || doc.age > 70) return false;
  if (!Number.isInteger(doc.salary) || doc.salary < 0 || doc.salary > 50000) return false;
  if (typeof doc.c5Sol !== 'boolean' || typeof doc.c6Sep !== 'boolean') return false;
  return true;
}

function projectV2ToV1(doc) {
  if (!validateStateV2(doc)) return { lossless: false, v1State: null };
  return {
    lossless: true,
    v1State: {
      schemaVersion: 1,
      schedule: doc.schedule,
      sector: doc.sector,
      age: doc.age,
      salary: doc.salary,
      c2: doc.c2,
      c3: doc.c3,
      c4: doc.c4,
      c5Sol: doc.c5Sol,
      c6Sep: doc.c6Sep
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    LAW_META,
    COMPASS_PASS_SCORE,
    COMPASS_EXEMPT_SALARY,
    SECTORS,
    C2_OPTIONS,
    C3_OPTIONS,
    C4_OPTIONS,
    SCHEDULES,
    SCHEDULE_EVAL_DATES,
    normalizeInput,
    getStage1Floor,
    getC1Benchmarks,
    evaluateCompass,
    evaluateStrict,
    getReviewNotice,
    transformV1ToV2,
    validateStateV2,
    projectV2ToV1
  };
}
