/* ==========================================================================
   strings.lab — algorithms, demos, self-tests
   ========================================================================== */

'use strict';

const MAX_LEN = 50000;
const MAX_VIZ = 4000;
const MAX_CELLS = 600;
const MAX_PI_VIZ = 40;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const COPY_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7"/></svg>';
const CROSS_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   Utilities
   -------------------------------------------------------------------------- */

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

function plural(count, one, few, many) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return one;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
}

function formatTime(ms) {
  if (!Number.isFinite(ms) || ms < 0.005) return '&lt; 0,01 мс';
  if (ms < 10) return ms.toFixed(2).replace('.', ',') + ' мс';
  return ms.toFixed(1).replace('.', ',') + ' мс';
}

function formatNumber(value) {
  return value.toLocaleString('ru-RU');
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    /* fall through to the legacy path */
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch (error) {
    return false;
  }
}

function copyWithFeedback(button, text) {
  copyText(text).then((ok) => {
    if (!ok) return;
    const hadLabel = Boolean(button.querySelector('span'));
    const original = button.innerHTML;
    button.classList.add('copied');
    button.innerHTML = CHECK_ICON + (hadLabel ? '<span>Скопировано</span>' : '');
    window.setTimeout(() => {
      button.classList.remove('copied');
      button.innerHTML = original;
    }, 1600);
  });
}

/* --------------------------------------------------------------------------
   Algorithms
   -------------------------------------------------------------------------- */

function prefixFunction(t) {
  const pi = new Int32Array(t.length);
  for (let i = 1, j = 0; i < t.length; i++) {
    while (j > 0 && t[i] !== t[j]) j = pi[j - 1];
    if (t[i] === t[j]) j++;
    pi[i] = j;
  }
  return pi;
}

function findAll(s, t) {
  if (t.length === 0) return [];
  const pi = prefixFunction(t);
  const result = [];

  for (let i = 0, j = 0; i < s.length; i++) {
    while (j > 0 && s[i] !== t[j]) j = pi[j - 1];
    if (s[i] === t[j]) j++;

    if (j === t.length) {
      result.push(i - t.length + 1);
      j = pi[j - 1];
    }
  }

  return result;
}

function minShift(s, t) {
  const n = s.length;
  if (n !== t.length) return -1;
  if (s === t) return 0;
  if (n === 0) return -1;

  const pi = prefixFunction(t);
  const doubled = s + s;
  let best = -1;

  for (let i = 0, j = 0; i < 2 * n - 1; i++) {
    while (j > 0 && doubled[i] !== t[j]) j = pi[j - 1];
    if (doubled[i] === t[j]) j++;

    if (j === t.length) {
      const p = i - n + 1;
      if (p < n) best = Math.max(best, p);
      j = pi[j - 1];
    }
  }

  return best === -1 ? -1 : n - best;
}

function rotateRight(s, k) {
  const n = s.length;
  if (n === 0) return s;
  k = ((k % n) + n) % n;
  return s.slice(n - k) + s.slice(0, n - k);
}

/* --------------------------------------------------------------------------
   Source code shown on the page
   -------------------------------------------------------------------------- */

const KMP_CODE = `// π[i] — длина наибольшего собственного префикса T[0..i],
// совпадающего с суффиксом той же подстроки.
function prefixFunction(t) {
  const pi = new Int32Array(t.length);

  for (let i = 1, j = 0; i < t.length; i++) {
    while (j > 0 && t[i] !== t[j]) j = pi[j - 1];
    if (t[i] === t[j]) j++;
    pi[i] = j;
  }

  return pi;
}

function findAll(s, t) {
  if (t.length === 0) return [];

  const pi = prefixFunction(t);
  const result = [];

  for (let i = 0, j = 0; i < s.length; i++) {
    while (j > 0 && s[i] !== t[j]) j = pi[j - 1];
    if (s[i] === t[j]) j++;

    if (j === t.length) {
      result.push(i - t.length + 1);
      j = pi[j - 1]; // ищем и пересекающиеся вхождения
    }
  }

  return result;
}`;

const SHIFT_CODE = `function minShift(s, t) {
  const n = s.length;
  if (n !== t.length) return -1; // длины не совпали
  if (s === t) return 0;         // минимальный сдвиг

  const pi = prefixFunction(t);  // функция из задачи 1
  const doubled = s + s;
  let best = -1;                 // позиция вхождения в S+S

  // Достаточно позиций 0..n-1: p = n - k
  for (let i = 0, j = 0; i < 2 * n - 1; i++) {
    while (j > 0 && doubled[i] !== t[j]) j = pi[j - 1];
    if (doubled[i] === t[j]) j++;

    if (j === t.length) {
      const p = i - n + 1;
      if (p < n) best = Math.max(best, p);
      j = pi[j - 1];
    }
  }

  return best === -1 ? -1 : n - best;
}`;

function highlightJS(line) {
  const tokens = [];
  let tokenIndex = 0;

  const store = (html) => {
    const marker = String.fromCharCode(0xE000 + tokenIndex++);
    tokens.push(html);
    return `\u0000${marker}\u0000`;
  };

  let out = line;
  out = out.replace(/\/\/.*$/, (match) => store(`<span class="tok-com">${escapeHtml(match)}</span>`));
  out = out.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, (match) => (
    store(`<span class="tok-str">${escapeHtml(match)}</span>`)
  ));
  out = out.replace(/\b(const|let|var|function|return|if|else|for|while|of|in|new|true|false|null|undefined)\b/g, (match) => (
    store(`<span class="tok-kw">${match}</span>`)
  ));
  out = out.replace(/\b\d+\b/g, (match) => store(`<span class="tok-num">${match}</span>`));
  out = escapeHtml(out);

  return out.replace(/\u0000([\uE000-\uF8FF])\u0000/g, (match, marker) => (
    tokens[marker.charCodeAt(0) - 0xE000]
  ));
}

function renderCode(source, target) {
  target.innerHTML = source.split('\n').map((line) => (
    `<span class="code-line">${line ? highlightJS(line) : '&nbsp;'}</span>`
  )).join('');
}

/* --------------------------------------------------------------------------
   Validation and counters
   -------------------------------------------------------------------------- */

function updateCounter(input, counter) {
  if (!counter) return;
  const length = input.value.length;
  counter.textContent = `${formatNumber(length)} / 50 000`;
  counter.classList.toggle('warn', length > 45000 && length <= MAX_LEN);
  counter.classList.toggle('over', length > MAX_LEN);
}

function validateField(input, label) {
  const value = input.value;
  if (value.length === 0) {
    return { error: `Строка ${label} пуста — введите хотя бы один символ.` };
  }
  if (value.length > MAX_LEN) {
    return { error: `Строка ${label} длиннее 50 000 символов (${formatNumber(value.length)}).` };
  }
  return { value };
}

function showAlert(id, message) {
  const alert = $(id);
  if (!alert) return;
  alert.textContent = message;
  alert.hidden = false;
}

function hideAlert(id) {
  const alert = $(id);
  if (!alert) return;
  alert.hidden = true;
  alert.textContent = '';
}

function resetResult(which) {
  const box = $(which === 1 ? '#result1' : '#result2');
  if (!box) return;
  box.classList.remove('has-result');
  box.innerHTML = which === 1 ? EMPTY_RESULT_1 : EMPTY_RESULT_2;
  if (which === 1) lastAnswer1 = '';
}

/* --------------------------------------------------------------------------
   Task 1 rendering
   -------------------------------------------------------------------------- */

let lastAnswer1 = '';

function buildPiTable(t) {
  if (!t) return '';
  const pi = prefixFunction(t);
  const limit = Math.min(t.length, MAX_PI_VIZ);

  let head = '<tr><th>i</th>';
  let chars = '<tr><th>T[i]</th>';
  let values = '<tr><th>π[i]</th>';

  for (let i = 0; i < limit; i++) {
    head += `<th>${i}</th>`;
    chars += `<td>${escapeHtml(t[i])}</td>`;
    values += `<td${pi[i] > 0 ? ' class="pos"' : ''}>${pi[i]}</td>`;
  }

  head += '</tr>';
  chars += '</tr>';
  values += '</tr>';

  const note = t.length > limit
    ? `<p class="pi-note">Показаны первые ${limit} из ${formatNumber(t.length)} символов.</p>`
    : '';

  return `<details class="pi-details">
    <summary>π-функция строки T</summary>
    <p class="pi-caption">π[i] — длина наибольшего собственного префикса подстроки T[0..i], который совпадает с её суффиксом.</p>
    <div class="pi-scroll">
      <table class="pi-table">
        <thead>${head}</thead>
        <tbody>${chars}${values}</tbody>
      </table>
    </div>
    ${note}
  </details>`;
}

function buildStrip(s, matches, patternLength) {
  const limit = Math.min(s.length, MAX_VIZ);
  const visible = s.slice(0, limit);
  const note = s.length > limit
    ? `<p class="viz-note">Показаны первые ${formatNumber(limit)} из ${formatNumber(s.length)} символов.</p>`
    : '';

  if (matches.length === 0) {
    return { html: escapeHtml(visible), note };
  }

  const starts = new Set();
  const startList = [];
  const diff = new Int32Array(limit + 1);

  for (const start of matches) {
    if (start >= limit) break;
    startList.push(start);
    starts.add(start);
    const end = Math.min(start + patternLength, limit);
    if (start < end) {
      diff[start] += 1;
      diff[end] -= 1;
    }
  }

  const showStarts = s.length <= MAX_CELLS || startList.length <= 120;

  const covered = new Uint8Array(limit);
  let depth = 0;
  for (let i = 0; i < limit; i++) {
    depth += diff[i];
    covered[i] = depth > 0 ? 1 : 0;
  }

  if (s.length <= MAX_CELLS) {
    let html = '';
    for (let i = 0; i < limit; i++) {
      const classes = ['char'];
      if (covered[i]) classes.push('hit');
      if (starts.has(i)) classes.push('start');
      const title = starts.has(i) ? ` title="Начало вхождения: ${i}"` : '';
      html += `<span class="${classes.join(' ')}"${title}>${escapeHtml(visible[i])}</span>`;
    }
    return { html, note, startsShown: true };
  }

  let html = '';
  let buffer = '';
  let bufferHit = false;

  const flush = () => {
    if (!buffer) return;
    html += bufferHit ? `<span class="hit-run">${escapeHtml(buffer)}</span>` : escapeHtml(buffer);
    buffer = '';
  };

  for (let i = 0; i < limit; i++) {
    if (showStarts && starts.has(i)) {
      flush();
      html += `<span class="tick" title="Начало вхождения: ${i}"></span>`;
    }
    const isHit = covered[i] === 1;
    if (buffer && isHit !== bufferHit) flush();
    bufferHit = isHit;
    buffer += visible[i];
  }
  flush();

  return { html, note, startsShown: showStarts };
}

function renderTask1(s, t, matches, elapsed) {
  const box = $('#result1');
  const count = matches.length;
  const countWord = plural(count, 'вхождение', 'вхождения', 'вхождений');
  const indices = matches.join(' ');
  const strip = buildStrip(s, matches, t.length);
  const piBlock = buildPiTable(t);

  const answer = count
    ? `<div class="answer-code" id="answer1">${escapeHtml(indices)}</div>`
    : '<div class="answer-code none" id="answer1">Вхождений нет — ответ пустой</div>';

  const copyButton = count
    ? `<button class="copy-mini" type="button" id="copy-answer1" title="Скопировать индексы" aria-label="Скопировать индексы">${COPY_ICON}</button>`
    : `<button class="copy-mini" type="button" disabled title="Копировать нечего" aria-label="Копировать нечего">${COPY_ICON}</button>`;

  box.classList.add('has-result');
  box.innerHTML = `
    <div class="result-head">
      <div>
        <div class="count-value">${formatNumber(count)}</div>
        <div class="count-label">${countWord}</div>
      </div>
      <div class="result-meta">
        <span class="meta-time">${formatTime(elapsed)}</span>
        <span>KMP · O(|S| + |T|)</span>
      </div>
    </div>
    <div class="answer-block">
      <div class="answer-head">
        <span class="micro-label">Индексы · по возрастанию</span>
        ${copyButton}
      </div>
      ${answer}
    </div>
    <div class="viz-block">
      <div class="viz-head">
        <span class="micro-label">Строка S</span>
        <div class="legend">
          <span><i class="sw-hit"></i> вхождение</span>
          ${strip.startsShown ? '<span><i class="sw-start"></i> начало</span>' : ''}
        </div>
      </div>
      <div class="string-strip">${strip.html}</div>
      ${strip.note}
    </div>
    ${piBlock}
  `;

  lastAnswer1 = indices;
  const copyButtonElement = $('#copy-answer1', box);
  if (copyButtonElement) {
    copyButtonElement.addEventListener('click', () => copyWithFeedback(copyButtonElement, indices));
  }
}

function runTask1() {
  const sInput = $('#s1');
  const tInput = $('#t1');
  hideAlert('#alert1');

  const s = validateField(sInput, 'S');
  const t = validateField(tInput, 'T');
  let firstInvalid = null;

  if (s.error) {
    sInput.classList.add('invalid');
    sInput.setAttribute('aria-invalid', 'true');
    firstInvalid = firstInvalid || sInput;
  } else {
    sInput.removeAttribute('aria-invalid');
  }
  if (t.error) {
    tInput.classList.add('invalid');
    tInput.setAttribute('aria-invalid', 'true');
    firstInvalid = firstInvalid || tInput;
  } else {
    tInput.removeAttribute('aria-invalid');
  }

  if (firstInvalid) {
    showAlert('#alert1', s.error || t.error);
    firstInvalid.focus();
    return;
  }

  const started = performance.now();
  const matches = findAll(s.value, t.value);
  const elapsed = performance.now() - started;

  renderTask1(s.value, t.value, matches, elapsed);
}

/* --------------------------------------------------------------------------
   Task 2 rendering
   -------------------------------------------------------------------------- */

function buildTape(prefix, suffix) {
  const total = prefix.length + suffix.length;
  const shortMode = total <= 48;
  const prefixLength = prefix.length;
  const suffixLength = suffix.length;

  let sParts;
  let tParts;

  if (shortMode) {
    sParts = `<span class="part part-pre">${escapeHtml(prefix)}</span><span class="part part-suf">${escapeHtml(suffix)}</span>`;
    tParts = `<span class="part part-suf">${escapeHtml(suffix)}</span><span class="part part-pre">${escapeHtml(prefix)}</span>`;
  } else {
    sParts = `
      <span class="part part-pre" style="flex:${prefixLength} 1 0;min-width:40px"><span>S[:${prefixLength}] · ${formatNumber(prefixLength)} симв.</span></span>
      <span class="part part-suf" style="flex:${suffixLength} 1 0;min-width:40px"><span>S[${prefixLength}:] · ${formatNumber(suffixLength)} симв.</span></span>
    `;
    tParts = `
      <span class="part part-suf" style="flex:${suffixLength} 1 0;min-width:40px"><span>S[${prefixLength}:] · ${formatNumber(suffixLength)} симв.</span></span>
      <span class="part part-pre" style="flex:${prefixLength} 1 0;min-width:40px"><span>S[:${prefixLength}] · ${formatNumber(prefixLength)} симв.</span></span>
    `;
  }

  return `<div class="tape-viz">
    <div class="tape-row">
      <span class="tape-label">S</span>
      <div class="tape${shortMode ? '' : ' bars'}">${sParts}</div>
    </div>
    <div class="tape-row">
      <span class="tape-label">T</span>
      <div class="tape${shortMode ? '' : ' bars'}">${tParts}</div>
    </div>
    <div class="tape-legend">
      <span><i class="swatch pre"></i> S[:${prefixLength}] — префикс, ${formatNumber(prefixLength)} ${plural(prefixLength, 'символ', 'символа', 'символов')}</span>
      <span><i class="swatch suf"></i> S[${prefixLength}:] — суффикс, ${formatNumber(suffixLength)} ${plural(suffixLength, 'символ', 'символа', 'символов')}</span>
    </div>
  </div>`;
}

function buildChain(s, shift) {
  if (shift > 8 || s.length > 24) return '';

  const chips = [];
  for (let step = 0; step <= shift; step++) {
    const value = rotateRight(s, step);
    chips.push(`<code class="chain-chip${step === shift ? ' final' : ''}">${escapeHtml(value)}</code>`);
    if (step < shift) chips.push('<span class="chain-arrow">→</span>');
  }

  return `<div class="chain">
    <div class="chain-label">${shift} ${plural(shift, 'шаг', 'шага', 'шагов')} вправо</div>
    <div class="chain-items">${chips.join('')}</div>
  </div>`;
}

function renderTask2(s, t, shift, elapsed) {
  const box = $('#result2');
  const n = s.length;
  const lengthsDiffer = n !== t.length;

  box.classList.add('has-result');

  if (shift === -1) {
    let reason;
    if (lengthsDiffer) {
      reason = `Длины строк различаются: ${formatNumber(n)} и ${formatNumber(t.length)}. Циклический сдвиг возможен только при равной длине.`;
    } else if (n === 1) {
      reason = 'Единственная ротация S не совпадает с T.';
    } else {
      reason = `Ни одна из ${formatNumber(n)} ${plural(n, 'ротации', 'ротаций', 'ротаций')} S не совпадает с T.`;
    }

    const algo = lengthsDiffer
      ? '|S| ≠ |T| ⇒ ответ −1'
      : 'T не входит в S+S на позициях p = 0…n−1 ⇒ ответ −1';

    box.innerHTML = `
      <div class="shift-head">
        <div>
          <div class="shift-label">Минимальный сдвиг вправо</div>
          <div class="shift-value neg">−1</div>
        </div>
        <span class="verdict fail">${CROSS_ICON} не сдвиг</span>
      </div>
      <p class="shift-text">${escapeHtml(reason)}</p>
      <div class="algo-line">${escapeHtml(algo)}</div>
    `;
    return;
  }

  if (shift === 0) {
    box.innerHTML = `
      <div class="shift-head">
        <div>
          <div class="shift-label">Минимальный сдвиг вправо</div>
          <div class="shift-value">0</div>
        </div>
        <span class="verdict">${CHECK_ICON} совпадение</span>
      </div>
      <p class="shift-text">Строки S и T совпадают, поэтому минимальный сдвиг — 0.</p>
      <div class="algo-line">S === T ⇒ k = 0 · проверка заняла ${formatTime(elapsed)}</div>
    `;
    return;
  }

  const cut = n - shift;
  const prefix = s.slice(0, cut);
  const suffix = s.slice(cut);

  box.innerHTML = `
    <div class="shift-head">
      <div>
        <div class="shift-label">Минимальный сдвиг вправо</div>
        <div class="shift-value">${shift}</div>
      </div>
      <span class="verdict">${CHECK_ICON} T — сдвиг S</span>
    </div>
    <p class="shift-text">Строка T получается из S сдвигом на ${shift} ${plural(shift, 'позицию', 'позиции', 'позиций')} вправо: <code>T = S[${cut}:] + S[:${cut}]</code>.</p>
    ${buildTape(prefix, suffix)}
    ${buildChain(s, shift)}
    <div class="algo-line">
      <span class="algo-key">S+S</span>
      T входит на позиции p = <b>${cut}</b> → k = n − p = ${n} − ${cut} = <b>${shift}</b>
    </div>
  `;
}

function runTask2() {
  const sInput = $('#s2');
  const tInput = $('#t2');
  hideAlert('#alert2');

  const s = validateField(sInput, 'S');
  const t = validateField(tInput, 'T');
  let firstInvalid = null;

  if (s.error) {
    sInput.classList.add('invalid');
    sInput.setAttribute('aria-invalid', 'true');
    firstInvalid = firstInvalid || sInput;
  } else {
    sInput.removeAttribute('aria-invalid');
  }
  if (t.error) {
    tInput.classList.add('invalid');
    tInput.setAttribute('aria-invalid', 'true');
    firstInvalid = firstInvalid || tInput;
  } else {
    tInput.removeAttribute('aria-invalid');
  }

  if (firstInvalid) {
    showAlert('#alert2', s.error || t.error);
    firstInvalid.focus();
    return;
  }

  const started = performance.now();
  const shift = minShift(s.value, t.value);
  const elapsed = performance.now() - started;

  renderTask2(s.value, t.value, shift, elapsed);
}

/* --------------------------------------------------------------------------
   Presets, clearing, input wiring
   -------------------------------------------------------------------------- */

const PRESETS = {
  t1: { fields: ['s1', 't1'], values: ['ababbababa', 'aba'], task: 1 },
  t1c: { fields: ['s1', 't1'], values: ['абвАБВ12абв', 'абв'], task: 1 },
  t2: { fields: ['s2', 't2'], values: ['zabcd', 'abcdz'], task: 2 },
  t2b: { fields: ['s2', 't2'], values: ['a', 'b'], task: 2 },
  t2c: { fields: ['s2', 't2'], values: ['Аbc12', '12Аbc'], task: 2 },
};

function fillFields(preset) {
  const [sId, tId] = preset.fields;
  const [sValue, tValue] = preset.values;
  const sInput = $(`#${sId}`);
  const tInput = $(`#${tId}`);

  sInput.value = sValue;
  tInput.value = tValue;
  updateCounter(sInput, $(`#counter-${sId}`));
  updateCounter(tInput, $(`#counter-${tId}`));
  sInput.classList.remove('invalid');
  tInput.classList.remove('invalid');
  sInput.removeAttribute('aria-invalid');
  tInput.removeAttribute('aria-invalid');
  hideAlert(preset.task === 1 ? '#alert1' : '#alert2');
}

function applyPreset(name, options = {}) {
  const preset = PRESETS[name];
  if (!preset) return;

  fillFields(preset);
  if (preset.task === 1) runTask1();
  else runTask2();

  if (options.scroll !== false) {
    const box = $(preset.task === 1 ? '#result1' : '#result2');
    window.setTimeout(() => {
      box.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }, 80);
  }
}

function clearTask(task) {
  const sInput = $(task === 1 ? '#s1' : '#s2');
  const tInput = $(task === 1 ? '#t1' : '#t2');
  const counterS = $(task === 1 ? '#counter-s1' : '#counter-s2');
  const counterT = $(task === 1 ? '#counter-t1' : '#counter-t2');

  sInput.value = '';
  tInput.value = '';
  updateCounter(sInput, counterS);
  updateCounter(tInput, counterT);
  sInput.classList.remove('invalid');
  tInput.classList.remove('invalid');
  sInput.removeAttribute('aria-invalid');
  tInput.removeAttribute('aria-invalid');
  hideAlert(task === 1 ? '#alert1' : '#alert2');
  resetResult(task);
  sInput.focus();
}

function wireInputs() {
  const fields = [
    { input: '#s1', counter: '#counter-s1', alert: '#alert1', task: 1 },
    { input: '#t1', counter: '#counter-t1', alert: '#alert1', task: 1 },
    { input: '#s2', counter: '#counter-s2', alert: '#alert2', task: 2 },
    { input: '#t2', counter: '#counter-t2', alert: '#alert2', task: 2 },
  ];

  fields.forEach(({ input, counter, alert, task }) => {
    const element = $(input);
    const counterElement = $(counter);

    element.addEventListener('input', () => {
      updateCounter(element, counterElement);
      element.classList.remove('invalid');
      element.removeAttribute('aria-invalid');
      hideAlert(alert);
    });

    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (task === 1) runTask1();
        else runTask2();
      }
    });

    updateCounter(element, counterElement);
  });

  $('#run1').addEventListener('click', runTask1);
  $('#run2').addEventListener('click', runTask2);
  $('#clear1').addEventListener('click', () => clearTask(1));
  $('#clear2').addEventListener('click', () => clearTask(2));

  $$('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => applyPreset(button.dataset.preset));
  });
}

/* --------------------------------------------------------------------------
   Navigation & reveal
   -------------------------------------------------------------------------- */

function initCodeExpanders() {
  const pairs = $$('.code-expand')
    .map((button) => ({ button, wrap: button.previousElementSibling }))
    .filter((pair) => pair.wrap && pair.wrap.classList.contains('code-wrap'));

  const update = ({ button, wrap }) => {
    const expanded = wrap.classList.contains('expanded');
    const hasOverflow = wrap.scrollHeight > wrap.clientHeight + 24;
    button.hidden = !hasOverflow && !expanded;
    button.classList.toggle('expanded', expanded);
    button.setAttribute('aria-expanded', String(expanded));
    const label = button.querySelector('span');
    if (label) label.textContent = expanded ? 'Свернуть код' : 'Развернуть код';
  };

  pairs.forEach((pair) => {
    pair.button.addEventListener('click', () => {
      pair.wrap.classList.toggle('expanded');
      update(pair);
      if (!pair.wrap.classList.contains('expanded')) pair.wrap.scrollTop = 0;
    });
    update(pair);
  });

  const updateAll = () => pairs.forEach(update);
  window.addEventListener('resize', updateAll);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateAll).catch(() => {});
  }
}

function initNav() {  const links = $$('[data-nav]');
  if (!links.length || !('IntersectionObserver' in window)) return;

  const sections = links
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  const activate = (id) => {
    links.forEach((link) => {
      const active = link.dataset.nav === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible.length) activate(visible[0].target.id);
  }, { rootMargin: '-15% 0px -62% 0px', threshold: 0 });

  sections.forEach((section) => observer.observe(section));
}

function initReveal() {
  const items = $$('.reveal, .hero-copy, .hero-visual');
  items.forEach((item) => item.classList.add('reveal'));

  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    items.forEach((item) => item.classList.add('in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach((item) => observer.observe(item));

  // Safety net: content must never stay invisible.
  window.setTimeout(() => items.forEach((item) => item.classList.add('in')), 3000);
}

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */

let EMPTY_RESULT_1 = '';
let EMPTY_RESULT_2 = '';

function init() {
  EMPTY_RESULT_1 = $('#result1').innerHTML;
  EMPTY_RESULT_2 = $('#result2').innerHTML;

  renderCode(KMP_CODE, $('#code-kmp'));
  renderCode(SHIFT_CODE, $('#code-shift'));

  $$('.copy-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const source = button.dataset.copy === 'kmp' ? KMP_CODE : SHIFT_CODE;
      copyWithFeedback(button, source);
    });
  });

  wireInputs();
  initCodeExpanders();
  initReveal();
  initNav();

  const params = new URLSearchParams(window.location.search);
  if (params.has('demo')) {
    applyPreset('t1', { scroll: false });
    applyPreset('t2', { scroll: false });
  }
}

init();
