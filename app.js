'use strict';

const el = id => document.getElementById(id);
const storageKey = 'sg-compass-check.language';
const stateKey = 'sg-compass-check.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  schedule: '2025-2026',
  sector: 'ict',
  age: 30,
  salary: 9500,
  c2: 'degree',
  c3: 'lt5',
  c4: 'p50',
  c5Sol: false,
  c6Sep: false
});

let state = loadState();
let invalidField = null;
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeInput(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeInput(DEFAULT_STATE);
    return normalizeInput(parsed);
  } catch {
    return normalizeInput(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatSgd(amount) {
  return Math.round(amount).toLocaleString('en-US');
}

function renderReviewBanner(t) {
  const banner = el('reviewDueBanner');
  const textNode = el('reviewDueText');
  if (!banner || !textNode) return;
  const notice = getReviewNotice(new Date());
  if (notice.due) {
    textNode.textContent = t.reviewDueNotice.replace('{date}', notice.reviewDue);
    banner.hidden = false;
  } else {
    banner.hidden = true;
    textNode.textContent = '';
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.docTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sg-compass-check', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderScoreBar(result) {
  const svg = el('scoreBarSvg');
  if (!svg) return;
  const W = 600;
  const maxScale = 80;
  const padX = 12;
  const barY = 12;
  const barH = 14;
  const barW = W - padX * 2;
  const xOf = pts => padX + (Math.min(maxScale, Math.max(0, pts)) / maxScale) * barW;

  const nodes = [];
  nodes.push(svgEl('rect', {
    x: padX, y: barY, width: barW, height: barH, rx: 7, fill: '#e2e0d5'
  }));

  if (result) {
    const p = result.points;
    const foundW = (Math.min(maxScale, p.foundational) / maxScale) * barW;
    const bonusStart = p.foundational;
    const bonusEnd = Math.min(maxScale, p.total);
    const bonusW = ((bonusEnd - bonusStart) / maxScale) * barW;

    const mainColor = !result.stage1Met ? '#a63429'
      : (result.passed ? '#2f5746' : (p.total >= 30 ? '#9a5b13' : '#a63429'));

    if (foundW > 0) {
      nodes.push(svgEl('rect', {
        x: padX, y: barY, width: foundW, height: barH, rx: 7, fill: mainColor
      }));
    }
    if (bonusW > 0) {
      nodes.push(svgEl('rect', {
        x: xOf(bonusStart), y: barY, width: bonusW, height: barH, rx: 4, fill: '#d9a441'
      }));
    }
  }

  const x40 = xOf(40);
  nodes.push(svgEl('line', {
    x1: x40, y1: 6, x2: x40, y2: 30,
    stroke: '#252f28', 'stroke-width': 2
  }));
  nodes.push(svgEl('text', {
    x: x40, y: 40, 'text-anchor': 'middle',
    fill: '#252f28', 'font-size': 10.5, 'font-weight': 700
  }, '40'));

  for (const mark of [0, 20, 60, 80]) {
    nodes.push(svgEl('text', {
      x: xOf(mark), y: 40,
      'text-anchor': mark === 0 ? 'start' : mark === 80 ? 'end' : 'middle',
      fill: '#58635b', 'font-size': 10
    }, String(mark)));
  }

  svg.replaceChildren(...nodes);
}

function buildActionHint(result, t) {
  if (result.isCompassExempt && result.stage1Met) return t.hintExempt;
  if (!result.stage1Met) {
    return t.hintStage1
      .replace('{d}', formatSgd(Math.abs(result.stage1Delta)))
      .replace('{floor}', formatSgd(result.stage1Floor));
  }
  if (result.passed) {
    const base = t.hintPassed
      .replace('{f}', String(result.points.foundational))
      .replace('{b}', String(result.points.bonus));
    return result.c5Capped && result.config.c5Sol ? `${base} ${t.c5CappedNote}` : base;
  }
  if (result.gapToC1Ten > 0) {
    return t.hintNeedPts
      .replace('{n}', String(result.pointsShort))
      .replace('{c1up}', '10')
      .replace('{target}', formatSgd(result.benchmarks.p65))
      .replace('{gap}', formatSgd(result.gapToC1Ten));
  }
  if (result.gapToC1Twenty > 0) {
    return t.hintNeedPts
      .replace('{n}', String(result.pointsShort))
      .replace('{c1up}', '10')
      .replace('{target}', formatSgd(result.benchmarks.p90))
      .replace('{gap}', formatSgd(result.gapToC1Twenty));
  }
  return t.hintNeedPtsNoC1.replace('{n}', String(result.pointsShort));
}

function renderInvalidState(t) {
  const pill = el('statusPill');
  pill.dataset.status = 'fail';
  pill.textContent = invalidField === 'age' ? t.inputInvalidAge : t.inputInvalidSalary;
  el('scoreValue').textContent = '—';
  el('stage1Value').textContent = '—';
  el('c1RefLabel').textContent = t.c1RefLabel.replace('{age}', String(state.age));
  el('c1RefValue').textContent = '—';
  for (const id of ['bdC1', 'bdC2', 'bdC3', 'bdC4', 'bdC5', 'bdC6']) el(id).textContent = '—';
  el('actionHint').textContent = invalidField === 'age' ? t.inputInvalidAge : t.inputInvalidSalary;
  el('shareBtn').disabled = true;
  el('salaryError').hidden = invalidField !== 'salary';
  el('salaryError').textContent = invalidField === 'salary' ? t.inputInvalidSalary : '';
  el('ageError').hidden = invalidField !== 'age';
  el('ageError').textContent = invalidField === 'age' ? t.inputInvalidAge : '';
  renderScoreBar(null);
  renderReviewBanner(t);
}

function render() {
  const code = currentLang();
  const t = messages[code];

  if (invalidField) {
    renderInvalidState(t);
    return;
  }

  el('salaryError').hidden = true;
  el('salaryError').textContent = '';
  el('ageError').hidden = true;
  el('ageError').textContent = '';
  el('shareBtn').disabled = false;

  const result = evaluateCompass(state);
  state = result.config;

  const pill = el('statusPill');
  pill.dataset.status = result.status;
  if (result.status === 'fail_stage1') pill.textContent = t.statusStage1Fail;
  else if (result.status === 'exempt') pill.textContent = t.statusExempt;
  else if (result.status === 'pass') pill.textContent = t.statusPass;
  else if (result.status === 'near') pill.textContent = t.statusNear.replace('{n}', String(result.pointsShort));
  else pill.textContent = t.statusFail.replace('{n}', String(result.pointsShort));

  el('scoreValue').textContent = String(result.points.total);

  const s1Text = result.stage1Met
    ? t.stage1Met.replace('{d}', formatSgd(result.stage1Delta))
    : t.stage1Short.replace('{d}', formatSgd(Math.abs(result.stage1Delta))).replace('{floor}', formatSgd(result.stage1Floor));
  el('stage1Value').textContent = `S$${formatSgd(result.stage1Floor)} · ${s1Text}`;

  el('c1RefLabel').textContent = t.c1RefLabel.replace('{age}', String(state.age));
  el('c1RefValue').textContent = t.c1RefVal
    .replace('{p65}', formatSgd(result.benchmarks.p65))
    .replace('{p90}', formatSgd(result.benchmarks.p90));

  const salaryInput = el('salary');
  if (document.activeElement !== salaryInput) salaryInput.value = String(state.salary);
  syncAmountRange(el('salaryRange'), state.salary, 0, Math.min(50000, Math.max(25000, state.salary + 100)), 100);

  const ageInput = el('age');
  if (document.activeElement !== ageInput) ageInput.value = String(state.age);
  el('sector').value = state.sector;

  for (const btn of document.querySelectorAll('[data-c2]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.c2 === state.c2));
  }
  for (const btn of document.querySelectorAll('[data-c3]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.c3 === state.c3));
  }
  for (const btn of document.querySelectorAll('[data-c4]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.c4 === state.c4));
  }
  for (const btn of document.querySelectorAll('[data-schedule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.schedule === state.schedule));
  }
  el('c5Toggle').setAttribute('aria-pressed', String(state.c5Sol));
  el('c6Toggle').setAttribute('aria-pressed', String(state.c6Sep));

  el('schedulePill').textContent = state.schedule;
  el('bdC1').textContent = String(result.points.c1);
  el('bdC2').textContent = String(result.points.c2);
  el('bdC3').textContent = String(result.points.c3);
  el('bdC4').textContent = String(result.points.c4);
  el('bdC5').textContent = '+' + result.points.c5;
  el('bdC6').textContent = '+' + result.points.c6;
  el('actionHint').textContent = buildActionHint(result, t);

  renderScoreBar(result);
  renderReviewBanner(t);
}

function updateState(patch) {
  invalidField = null;
  state = normalizeInput({ ...state, ...patch });
  saveState();
  render();
}

el('salaryDown').onclick = () => updateState({ salary: state.salary - 500 });
el('salaryUp').onclick = () => updateState({ salary: state.salary + 500 });
el('salary').oninput = () => {
  const raw = el('salary').value.trim();
  const check = evaluateStrict({ ...state, salary: raw });
  if (check.ok) {
    updateState({ salary: Number(raw) });
  } else {
    invalidField = 'salary';
    render();
  }
};
el('salary').onblur = () => {
  if (invalidField === 'salary') return;
  el('salary').value = String(state.salary);
};
el('salaryRange').oninput = () => updateState({ salary: Number(el('salaryRange').value) });

el('ageDown').onclick = () => updateState({ age: state.age - 1 });
el('ageUp').onclick = () => updateState({ age: state.age + 1 });
el('age').oninput = () => {
  const raw = el('age').value.trim();
  const check = evaluateStrict({ ...state, age: raw });
  if (check.ok) {
    updateState({ age: Number(raw) });
  } else {
    invalidField = 'age';
    render();
  }
};
el('age').onblur = () => {
  if (invalidField === 'age') return;
  el('age').value = String(state.age);
};

el('sector').onchange = () => updateState({ sector: el('sector').value });

for (const btn of document.querySelectorAll('[data-c2]')) {
  btn.onclick = () => updateState({ c2: btn.dataset.c2 });
}
for (const btn of document.querySelectorAll('[data-c3]')) {
  btn.onclick = () => updateState({ c3: btn.dataset.c3 });
}
for (const btn of document.querySelectorAll('[data-c4]')) {
  btn.onclick = () => updateState({ c4: btn.dataset.c4 });
}
for (const btn of document.querySelectorAll('[data-schedule]')) {
  btn.onclick = () => updateState({ schedule: btn.dataset.schedule });
}

el('c5Toggle').onclick = () => updateState({ c5Sol: !state.c5Sol });
el('c6Toggle').onclick = () => updateState({ c6Sep: !state.c6Sep });

el('shareBtn').onclick = async () => {
  if (invalidField) return;
  const code = currentLang();
  const t = messages[code];
  const r = evaluateCompass(state);
  const sectorMap = {
    ict: t.sectorIct,
    finance: t.sectorFinance,
    prof: t.sectorProf,
    wholesale: t.sectorWholesale,
    manufacturing: t.sectorManufacturing,
    other: t.sectorOther
  };
  const stage1Text = r.stage1Met
    ? t.stage1Met.replace('{d}', formatSgd(r.stage1Delta))
    : t.stage1Short.replace('{d}', formatSgd(Math.abs(r.stage1Delta))).replace('{floor}', formatSgd(r.stage1Floor));
  const statusText = el('statusPill').textContent;
  const summary = t.summaryTemplate
    .replace('{schedule}', r.config.schedule)
    .replace('{sector}', sectorMap[r.config.sector] || r.config.sector)
    .replace('{age}', String(r.config.age))
    .replace('{salary}', formatSgd(r.config.salary))
    .replace('{floor}', formatSgd(r.stage1Floor))
    .replace('{stage1}', stage1Text)
    .replace('{total}', String(r.points.total))
    .replace('{status}', statusText)
    .replace('{c1}', String(r.points.c1))
    .replace('{c2}', String(r.points.c2))
    .replace('{c3}', String(r.points.c3))
    .replace('{c4}', String(r.points.c4))
    .replace('{c5}', String(r.points.c5))
    .replace('{c6}', String(r.points.c6));
  const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  const payload = url ? `${summary}\n${url}` : summary;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(url ? { title: t.docTitle, text: summary, url } : { title: t.docTitle, text: summary });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(payload);
      showToast(t.shareCopied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = payload;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.shareCopied : t.shareFailed);
  } catch {
    showToast(t.shareFailed);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  invalidField = null;
  state = normalizeInput(DEFAULT_STATE);
  el('salary').value = String(state.salary);
  el('age').value = String(state.age);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  invalidField = null;
  state = normalizeInput(lastUndoSnapshot);
  lastUndoSnapshot = null;
  el('salary').value = String(state.salary);
  el('age').value = String(state.age);
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try {
      await navigator.clipboard.writeText(u);
      showToast(messages[currentLang()].shareCopied);
      return;
    } catch {}
    try {
      const area = document.createElement('textarea');
      area.value = u;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? messages[currentLang()].shareCopied : messages[currentLang()].shareFailed);
    } catch {
      showToast(messages[currentLang()].shareFailed);
    }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
