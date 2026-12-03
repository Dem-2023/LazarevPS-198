/* ============================================================
   SORTOGRAF° — sorting observatory
   Vanilla JS. No dependencies.
   ============================================================ */

(() => {
  "use strict";

  /* ------------------------------------------------------------
     Data
     ------------------------------------------------------------ */

  const PSEUDO = {
    bubble: [
      "function bubbleSort(a) {",
      "  for (let i = 0; i < a.length - 1; i++) {",
      "    let swapped = false",
      "    for (let j = 0; j < a.length - i - 1; j++) {",
      "      if (a[j] > a[j + 1]) {",
      "        swap(a[j], a[j + 1])",
      "        swapped = true",
      "      }",
      "    }",
      "    if (!swapped) break",
      "  }",
      "  return a",
      "}",
    ],
    merge: [
      "function mergeSort(a, lo, hi) {",
      "  if (lo >= hi) return",
      "  const mid = Math.floor((lo + hi) / 2)",
      "  mergeSort(a, lo, mid)",
      "  mergeSort(a, mid + 1, hi)",
      "  merge(a, lo, mid, hi)",
      "}",
      "",
      "function merge(a, lo, mid, hi) {",
      "  const L = a.slice(lo, mid + 1)",
      "  const R = a.slice(mid + 1, hi + 1)",
      "  let i = 0, j = 0, k = lo",
      "  while (i < L.length && j < R.length) {",
      "    if (L[i] <= R[j]) a[k++] = L[i++]",
      "    else a[k++] = R[j++]",
      "  }",
      "  while (i < L.length) a[k++] = L[i++]",
      "  while (j < R.length) a[k++] = R[j++]",
      "}",
    ],
    quick: [
      "function quickSort(a, lo, hi) {",
      "  if (lo >= hi) return",
      "  const pivot = a[hi]",
      "  let i = lo",
      "  for (let j = lo; j < hi; j++) {",
      "    if (a[j] < pivot) {",
      "      swap(a[i], a[j])",
      "      i++",
      "    }",
      "  }",
      "  swap(a[i], a[hi])",
      "  quickSort(a, lo, i - 1)",
      "  quickSort(a, i + 1, hi)",
      "}",
    ],
  };

  const ALGORITHMS = {
    bubble: {
      key: "bubble",
      index: 1,
      num: "01",
      name: "Bubble",
      nameUp: "BUBBLE",
      nameRu: "пузырьковая",
      file: "bubble.js",
      complexity: "O(n²)",
      space: "O(1)",
      stable: true,
      moveLabel: "Обмены",
      idleTrace:
        "Хаос на старте. Пузырьковая сортировка готова к первому проходу.",
      railBlurb:
        "Соседние пары меняются местами, пока крупные элементы не всплывут в конец.",
      advance: generateBubble,
      code: PSEUDO.bubble,
    },
    merge: {
      key: "merge",
      index: 2,
      num: "02",
      name: "Merge",
      nameUp: "MERGE",
      nameRu: "слияние",
      file: "merge.js",
      complexity: "O(n log n)",
      space: "O(n)",
      stable: true,
      moveLabel: "Записи",
      idleTrace:
        "Массив делится на половины. Запусти, чтобы увидеть, как они снова станут целым.",
      railBlurb:
        "Массив делится пополам, а затем половины собираются в идеальном порядке.",
      advance: generateMerge,
      code: PSEUDO.merge,
    },
    quick: {
      key: "quick",
      index: 3,
      num: "03",
      name: "Quick",
      nameUp: "QUICK",
      nameRu: "быстрая",
      file: "quick.js",
      complexity: "O(n log n)",
      space: "O(log n)",
      stable: false,
      moveLabel: "Обмены",
      idleTrace:
        "Опорный элемент ещё не выбран. Дай Quick Sort точку опоры — и начнётся танец.",
      railBlurb:
        "Опорный элемент раскидывает числа влево и вправо. Обычно — молниеносно.",
      advance: generateQuick,
      code: PSEUDO.quick,
    },
  };

  const ALGO_ORDER = ["bubble", "merge", "quick"];

  const COLOR_STOPS = [
    [83, 68, 255],
    [155, 107, 255],
    [255, 103, 164],
    [255, 111, 60],
    [217, 255, 62],
  ];

  const numberFormatter = new Intl.NumberFormat("ru-RU");

  /* ------------------------------------------------------------
     Sorting traces
     Every algorithm returns a list of small, drawable events.
     ------------------------------------------------------------ */

  function generateBubble(input) {
    const a = input.slice();
    const events = [];
    const n = a.length;

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;

      for (let j = 0; j < n - i - 1; j++) {
        events.push({
          type: "compare",
          indices: [j, j + 1],
          a: a[j],
          b: a[j + 1],
          line: 5,
        });

        if (a[j] > a[j + 1]) {
          const left = a[j];
          const right = a[j + 1];
          a[j] = right;
          a[j + 1] = left;
          events.push({
            type: "swap",
            indices: [j, j + 1],
            a: left,
            b: right,
            line: 6,
          });
          swapped = true;
        }
      }

      events.push({
        type: "settle",
        index: n - 1 - i,
        value: a[n - 1 - i],
        line: 10,
      });

      if (!swapped) break;
    }

    events.push({ type: "done", line: 12 });
    return events;
  }

  function generateMerge(input) {
    const a = input.slice();
    const events = [];

    function mergeSort(lo, hi) {
      if (lo >= hi) return;

      const mid = Math.floor((lo + hi) / 2);
      mergeSort(lo, mid);
      mergeSort(mid + 1, hi);

      const left = a.slice(lo, mid + 1);
      const right = a.slice(mid + 1, hi + 1);
      let i = 0;
      let j = 0;
      let k = lo;

      while (i < left.length && j < right.length) {
        const leftValue = left[i];
        const rightValue = right[j];

        events.push({
          type: "compare",
          indices: [lo + i, mid + 1 + j],
          a: leftValue,
          b: rightValue,
          line: 14,
        });

        if (leftValue <= rightValue) {
          a[k] = leftValue;
          events.push({
            type: "write",
            index: k,
            value: leftValue,
            source: lo + i,
            line: 14,
          });
          i++;
        } else {
          a[k] = rightValue;
          events.push({
            type: "write",
            index: k,
            value: rightValue,
            source: mid + 1 + j,
            line: 15,
          });
          j++;
        }

        k++;
      }

      while (i < left.length) {
        a[k] = left[i];
        events.push({
          type: "write",
          index: k,
          value: left[i],
          source: lo + i,
          line: 17,
        });
        i++;
        k++;
      }

      while (j < right.length) {
        a[k] = right[j];
        events.push({
          type: "write",
          index: k,
          value: right[j],
          source: mid + 1 + j,
          line: 18,
        });
        j++;
        k++;
      }
    }

    mergeSort(0, a.length - 1);
    events.push({ type: "done", line: 6 });
    return events;
  }

  function generateQuick(input) {
    const a = input.slice();
    const events = [];

    function quickSort(lo, hi) {
      if (lo > hi) return;

      if (lo === hi) {
        events.push({
          type: "settle",
          index: lo,
          value: a[lo],
          line: 2,
        });
        return;
      }

      const pivot = a[hi];
      events.push({
        type: "pivot",
        index: hi,
        value: pivot,
        line: 3,
      });

      let i = lo;

      for (let j = lo; j < hi; j++) {
        events.push({
          type: "compare",
          indices: [j, hi],
          a: a[j],
          b: pivot,
          pivotIndex: hi,
          line: 6,
        });

        if (a[j] < pivot) {
          if (i !== j) {
            const left = a[i];
            const right = a[j];
            a[i] = right;
            a[j] = left;
            events.push({
              type: "swap",
              indices: [i, j],
              a: left,
              b: right,
              pivotIndex: hi,
              line: 7,
            });
          }
          i++;
        }
      }

      if (i !== hi) {
        const left = a[i];
        const right = a[hi];
        a[i] = right;
        a[hi] = left;
        events.push({
          type: "swap",
          indices: [i, hi],
          a: left,
          b: right,
          line: 11,
        });
      }

      events.push({
        type: "settle",
        index: i,
        value: a[i],
        line: 11,
      });

      quickSort(lo, i - 1);
      quickSort(i + 1, hi);
    }

    quickSort(0, a.length - 1);
    events.push({ type: "done", line: 14 });
    return events;
  }

  /* ------------------------------------------------------------
     DOM
     ------------------------------------------------------------ */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const els = {
    boot: $("#boot"),
    bootBar: $("#bootBar"),
    bootPercent: $("#bootPercent"),
    header: $("#siteHeader"),
    scrollProgress: $("#scrollProgress"),
    cursorDot: $("#cursorDot"),
    cursorRing: $("#cursorRing"),
    console: $("#console"),
    modeSwitch: $("#modeSwitch"),
    modeButtons: $$(".mode-btn"),
    algoButtons: $$(".algo-btn"),
    soundBtn: $("#soundBtn"),
    soundLabel: $("#soundLabel"),
    systemStatusText: $("#systemStatusText"),
    railLabelText: $("#railLabelText"),
    railLabelCount: $("#railLabelCount"),
    railInsightLabel: $("#railInsightLabel"),
    railInsightText: $("#railInsightText"),
    sizeRange: $("#sizeRange"),
    sizeOutput: $("#sizeOutput"),
    speedRange: $("#speedRange"),
    speedOutput: $("#speedOutput"),
    playBtn: $("#playBtn"),
    playLabel: $("#playLabel"),
    shuffleBtn: $("#shuffleBtn"),
    stepBtn: $("#stepBtn"),
    resetBtn: $("#resetBtn"),
    stageModeLabel: $("#stageModeLabel"),
    stageState: $("#stageState"),
    stageQuickPlay: $("#stageQuickPlay"),
    stageTitle: $("#stageTitle"),
    stageRu: $("#stageRu"),
    stageChips: $("#stageChips"),
    metricComparisons: $("#metricComparisons"),
    metricMovesLabel: $("#metricMovesLabel"),
    metricMoves: $("#metricMoves"),
    metricTime: $("#metricTime"),
    arena: $("#arena"),
    arenaModeLabel: $("#arenaModeLabel"),
    arenaInfo: $("#arenaInfo"),
    barField: $("#barField"),
    bars: $("#bars"),
    lanes: $("#lanes"),
    finishPill: $("#finishPill"),
    finishText: $("#finishText"),
    barTip: $("#barTip"),
    barTipIndex: $("#barTipIndex"),
    barTipValue: $("#barTipValue"),
    sparks: $("#sparks"),
    traceText: $("#traceText"),
    codeFile: $("#codeFile"),
    codeContext: $("#codeContext"),
    progressRing: $("#progressRing"),
    progressValue: $("#progressValue"),
    progressCaption: $(".progress-caption"),
    liveStatus: $("#liveStatus"),
    arraySummary: $("#arraySummary"),
    chartWrap: $("#chartWrap"),
    chartCard: $("#chartCard"),
    selftest: $("#selftest"),
  };

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  const finePointer = window.matchMedia("(pointer: fine)");

  /* ------------------------------------------------------------
     State
     ------------------------------------------------------------ */

  const state = {
    mode: "solo",
    algorithm: "bubble",
    phase: "idle",
    size: 42,
    speed: 58,
    base: [],
    min: 0,
    max: 100,
    runs: [],
    winner: null,
    finishedCount: 0,
    elapsedBase: 0,
    resumedAt: 0,
    lastFrame: 0,
    credit: 0,
    finishedAt: 0,
    rafId: 0,
    soundOn: false,
    pendingSound: null,
    lastTraceHTML: "",
    lastCodeKey: "",
    lastFillState: "",
    tipIndex: null,
    lastUiPaint: 0,
    winnerElapsedMs: 0,
  };

  const laneEls = new Map();
  let soloBarEls = [];
  let entranceTimer = 0;
  let laneEntranceTimer = 0;

  /* ------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------ */

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function formatCount(value) {
    return numberFormatter.format(Math.max(0, value));
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "0.00";
    if (seconds < 10) return seconds.toFixed(2);
    if (seconds < 100) return seconds.toFixed(1);
    return String(Math.round(seconds));
  }

  function formatValue(value) {
    return String(value).padStart(2, "0");
  }

  function escapeHTML(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function getElapsedMs(now = performance.now()) {
    if (state.phase === "running") {
      return state.elapsedBase + Math.max(0, now - state.resumedAt);
    }
    return state.elapsedBase;
  }

  function getElapsedSeconds(now = performance.now()) {
    return getElapsedMs(now) / 1000;
  }

  function opsPerSecond(speed = state.speed) {
    const t = (clamp(speed, 1, 100) - 1) / 99;
    return Math.round(4 * Math.pow(2000, t));
  }

  function colorFor(value) {
    const span = state.max - state.min || 1;
    const t = clamp((value - state.min) / span, 0, 1);
    const scaled = t * (COLOR_STOPS.length - 1);
    const index = Math.min(COLOR_STOPS.length - 2, Math.floor(scaled));
    const local = scaled - index;
    const from = COLOR_STOPS[index];
    const to = COLOR_STOPS[index + 1];
    const rgb = from.map((channel, i) =>
      Math.round(channel + (to[i] - channel) * local)
    );
    return `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`;
  }

  function heightFor(value) {
    const span = state.max - state.min || 1;
    const t = clamp((value - state.min) / span, 0, 1);
    return 6 + t * 93;
  }

  function generateArray(size) {
    const values = [];
    if (size === 1) {
      values.push(64);
      return values;
    }

    for (let i = 0; i < size; i++) {
      values.push(Math.round(6 + (i / (size - 1)) * 94));
    }

    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [values[i], values[j]] = [values[j], values[i]];
    }

    let sorted = true;
    for (let i = 1; i < values.length; i++) {
      if (values[i] < values[i - 1]) {
        sorted = false;
        break;
      }
    }
    if (sorted && values.length > 1) {
      [values[0], values[values.length - 1]] = [
        values[values.length - 1],
        values[0],
      ];
    }

    return values;
  }

  function getDisplayRun() {
    if (!state.runs.length) return null;
    if (state.mode === "solo") return state.runs[0];

    if (state.winner) return state.winner;

    let leader = null;
    let leaderProgress = -1;

    for (const run of state.runs) {
      const progress = run.events.length ? run.idx / run.events.length : 1;
      if (progress > leaderProgress) {
        leaderProgress = progress;
        leader = run;
      }
    }

    return leader;
  }

  function allRunsDone() {
    return state.runs.length > 0 && state.runs.every((run) => run.done);
  }

  function announce(message) {
    if (!els.liveStatus) return;
    els.liveStatus.textContent = "";
    window.setTimeout(() => {
      els.liveStatus.textContent = message;
    }, 20);
  }

  /* ------------------------------------------------------------
     Array + visual construction
     ------------------------------------------------------------ */

  function setArray(values) {
    state.base = values;
    state.min = Math.min(...values);
    state.max = Math.max(...values);
    updateArrayInfo();
  }

  function updateArrayInfo() {
    const values = state.base;
    if (!values.length) return;

    els.arenaInfo.textContent =
      state.mode === "race"
        ? `n ${String(values.length).padStart(2, "0")} · race ×3`
        : `n ${String(values.length).padStart(2, "0")} · range ${formatValue(
            state.min
          )}—${formatValue(state.max)}`;

    const preview = values.slice(0, 10).join(", ");
    els.arraySummary.textContent = `${values.length} элементов. Значения от ${state.min} до ${state.max}. Начало массива: ${preview}${values.length > 10 ? "…" : "."}`;
  }

  function createBar(value, index, kind) {
    const bar = document.createElement("div");
    bar.className = kind === "lane" ? "lane__bar" : "bar";
    bar.dataset.index = String(index);
    bar.dataset.value = String(value);
    bar.style.height = `${heightFor(value).toFixed(2)}%`;
    const color = colorFor(value);
    bar.style.setProperty("--c", color);
    bar.dataset.color = color;
    bar.style.setProperty("--i", String(index));
    bar.style.setProperty("--delay", `${Math.min(index * 8, 360)}ms`);
    return bar;
  }

  function buildSoloBars(animate = true) {
    els.bars.innerHTML = "";
    els.bars.classList.remove("is-complete", "is-entering");
    el_safeClearTimeout(entranceTimer);

    const values = state.base;
    const fragment = document.createDocumentFragment();
    soloBarEls = [];

    for (let i = 0; i < values.length; i++) {
      const bar = createBar(values[i], i, "bar");
      fragment.appendChild(bar);
      soloBarEls.push(bar);
    }

    els.bars.style.setProperty(
      "--bar-gap",
      values.length > 120
        ? "1px"
        : values.length > 72
        ? "2px"
        : values.length > 36
        ? "3px"
        : "5px"
    );
    els.bars.classList.toggle("is-dense", values.length > 80);
    els.bars.appendChild(fragment);

    if (animate && !prefersReducedMotion.matches) {
      void els.bars.offsetWidth;
      els.bars.classList.add("is-entering");
      entranceTimer = window.setTimeout(() => {
        els.bars.classList.remove("is-entering");
      }, 1150);
    }
  }

  function buildLaneBars(animate = true) {
    laneEls.clear();
    els.lanes.innerHTML = "";
    els.lanes.classList.remove("is-complete", "is-entering");
    window.clearTimeout(laneEntranceTimer);
    ALGO_ORDER.forEach((key, laneIndex) => {
      const algorithm = ALGORITHMS[key];
      const lane = document.createElement("article");
      lane.className = "lane";
      lane.dataset.algo = key;
      lane.setAttribute("aria-label", `Дорожка ${algorithm.name} Sort`);

      const head = document.createElement("header");
      head.className = "lane__head";
      head.innerHTML = `
        <span class="lane__rank is-pending" aria-label="Место пока не определено"></span>
        <span class="lane__name"><strong>${algorithm.name}</strong><span>${algorithm.nameRu}</span></span>
        <span class="lane__stats">
          <span>сравн. <b data-stat="comparisons">0</b></span>
          <span>перем. <b data-stat="moves">0</b></span>
        </span>
        <span class="lane__pct">0%</span>
      `;

      const barsContainer = document.createElement("div");
      barsContainer.className = "lane__bars";
      barsContainer.setAttribute("role", "img");
      barsContainer.setAttribute(
        "aria-label",
        `Визуализация массива для ${algorithm.name} Sort`
      );

      const fragment = document.createDocumentFragment();
      const barEls = [];

      state.base.forEach((value, index) => {
        const bar = createBar(value, index, "lane");
        bar.style.setProperty("--delay", `${Math.min(index * 4 + laneIndex * 25, 420)}ms`);
        fragment.appendChild(bar);
        barEls.push(bar);
      });

      barsContainer.appendChild(fragment);

      const progress = document.createElement("span");
      progress.className = "lane__progress";
      progress.innerHTML = "<i></i>";

      lane.append(head, barsContainer, progress);
      els.lanes.appendChild(lane);

      laneEls.set(key, {
        lane,
        head,
        rank: $(".lane__rank", lane),
        pct: $(".lane__pct", lane),
        stats: {
          comparisons: $('[data-stat="comparisons"]', lane),
          moves: $('[data-stat="moves"]', lane),
        },
        barsContainer,
        progressFill: $(".lane__progress i", lane),
        barEls,
      });
    });

    if (animate && !prefersReducedMotion.matches) {
      void els.lanes.offsetWidth;
      els.lanes.classList.add("is-entering");
      laneEntranceTimer = window.setTimeout(() => {
        els.lanes.classList.remove("is-entering");
      }, 1100);
    }
  }

  function el_safeClearTimeout(id) {
    if (id) window.clearTimeout(id);
  }

  function mountCurrentView(animate = true) {
    els.arena.classList.remove("is-complete");
    els.finishPill.classList.remove("is-visible");

    if (state.mode === "race") {
      els.arena.classList.add("is-race");
      els.lanes.hidden = false;
      els.barField.setAttribute("aria-hidden", "true");
      buildLaneBars(animate);
    } else {
      els.arena.classList.remove("is-race");
      els.lanes.hidden = true;
      els.barField.setAttribute("aria-hidden", "false");
      buildSoloBars(animate);
    }
  }

  /* ------------------------------------------------------------
     Header / stage copy
     ------------------------------------------------------------ */

  function updateModeUI() {
    els.console.dataset.mode = state.mode;
    els.modeSwitch.dataset.active = state.mode;

    els.modeButtons.forEach((button) => {
      const active = button.dataset.mode === state.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (state.mode === "race") {
      els.stageModeLabel.textContent = "гонка / три алгоритма";
      els.stageTitle.innerHTML = "TRIPLE <em>RACE</em>";
      els.stageRu.textContent = "×3";
      els.stageChips.innerHTML = `
        <span class="chip chip--accent">3 дорожки</span>
        <span class="chip">один массив</span>
        <span class="chip">равные условия</span>
      `;
      els.metricMovesLabel.textContent = "Движения";
      els.arenaModeLabel.textContent = "three lanes / one goal";
      els.progressCaption.textContent = "средний";
      els.arenaInfo.textContent = `n ${String(state.size).padStart(2, "0")} · race ×3`;
      els.railLabelText.textContent = "Участники";
      els.railLabelCount.textContent = "3 / 3";
      els.railInsightLabel.textContent = "Правила гонки";
      els.railInsightText.textContent =
        "Три стратегии сортируют один массив. Побеждает тот, кто раньше доберётся до порядка.";
    } else {
      const algorithm = ALGORITHMS[state.algorithm];
      els.stageModeLabel.textContent = `соло / алгоритм ${algorithm.num}`;
      els.stageTitle.innerHTML = `${algorithm.nameUp} <em>SORT</em>`;
      els.stageRu.textContent = algorithm.nameRu;
      els.stageChips.innerHTML = `
        <span class="chip">время ${algorithm.complexity}</span>
        <span class="chip">память ${algorithm.space}</span>
        <span class="chip${algorithm.stable ? "" : " chip--accent"}">${
        algorithm.stable ? "стабильная" : "нестабильная"
      }</span>
      `;
      els.metricMovesLabel.textContent = algorithm.moveLabel;
      els.arenaModeLabel.textContent = `visual field / ${algorithm.num}`;
      els.progressCaption.textContent = "прогресс";
      els.arenaInfo.textContent = `n ${String(state.size).padStart(
        2,
        "0"
      )} · range ${formatValue(state.min)}—${formatValue(state.max)}`;
      els.railLabelText.textContent = "Алгоритм";
      els.railLabelCount.textContent = "01—03";
      els.railInsightLabel.textContent = "О характере";
      els.railInsightText.textContent = algorithm.railBlurb;
    }

    els.console.dataset.algo = state.algorithm;
    updateAlgoUI();
  }

  function updateAlgoUI() {
    els.algoButtons.forEach((button) => {
      const active =
        state.mode === "solo" && button.dataset.algo === state.algorithm;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function updatePhaseUI() {
    const phase = state.phase;
    els.console.dataset.phase = phase;

    const phaseLabels = {
      idle: "ready",
      running: "live",
      paused: "paused",
      done: "done",
    };
    els.systemStatusText.textContent = phaseLabels[phase] || "ready";
    els.stageState.textContent =
      phase === "idle"
        ? "готов"
        : phase === "running"
        ? "live"
        : phase === "paused"
        ? "пауза"
        : "финиш";

    let label;
    if (phase === "running") label = "Пауза";
    else if (phase === "paused") label = "Продолжить";
    else if (phase === "done") label = "Ещё раз";
    else if (state.mode === "race") label = "Начать гонку";
    else label = "Запустить";

    els.playLabel.textContent = label;
    els.playBtn.setAttribute(
      "aria-label",
      phase === "running"
        ? "Поставить визуализацию на паузу"
        : phase === "paused"
        ? "Продолжить визуализацию"
        : phase === "done"
        ? "Запустить визуализацию заново"
        : "Запустить визуализацию"
    );

    els.stepBtn.disabled = phase === "running";
    els.arena.classList.toggle("is-running", phase === "running");
    els.arena.classList.toggle("is-complete", phase === "done");

    if (els.stageQuickPlay) {
      els.stageQuickPlay.setAttribute(
        "aria-label",
        phase === "running"
          ? "Поставить на паузу"
          : phase === "paused"
          ? "Продолжить"
          : "Запустить визуализацию"
      );
    }
  }

  /* ------------------------------------------------------------
     Trace, metrics, progress and code strip
     ------------------------------------------------------------ */

  function eventToTrace(event, prefix = "") {
    if (!event) return "Ожидание первого шага.";

    let body = "";
    switch (event.type) {
      case "compare":
        body = `Сравниваем <em>${event.a}</em> и <em>${event.b}</em>`;
        break;
      case "swap":
        body = `Меняем <em>${event.a}</em> и <em>${event.b}</em> местами`;
        break;
      case "write":
        body = `Записываем <em>${event.value}</em> в позицию ${event.index}`;
        break;
      case "pivot":
        body = `Опорный элемент — <em>${event.value}</em>`;
        break;
      case "settle":
        body = `Элемент <em>${event.value}</em> занимает финальную позицию`;
        break;
      case "done":
        body = "Массив полностью упорядочен.";
        break;
      default:
        body = "Следующий шаг.";
    }

    return prefix
      ? `<span class="trace-prefix">${prefix}</span> ${body}`
      : body;
  }

  function setTrace(html) {
    if (html === state.lastTraceHTML) return;
    state.lastTraceHTML = html;
    els.traceText.innerHTML = html;
  }

  function updateTrace() {
    if (state.phase === "idle") {
      setTrace(
        state.mode === "race"
          ? "Три алгоритма на стартовой линии. Один массив, три разных характера."
          : ALGORITHMS[state.algorithm].idleTrace
      );
      return;
    }

    if (state.phase === "done") {
      const seconds = formatTime((state.elapsedBase || 0) / 1000);
      if (state.mode === "race") {
        const winner = state.winner;
        if (winner) {
          const winnerSeconds = formatTime(
            (state.winnerElapsedMs || state.elapsedBase || 0) / 1000
          );
          setTrace(
            `<span class="trace-prefix">${winner.name.toUpperCase()}</span> финиширует первым за <em>${winnerSeconds}</em> с — <em>${formatCount(
              winner.comparisons
            )}</em> сравнений. Гонка окончена.`
          );
        } else {
          setTrace("Гонка окончена. Все три стратегии добрались до порядка.");
        }
      } else {
        const run = state.runs[0];
        setTrace(
          `Готово. <em>${state.size}</em> элементов, <em>${formatCount(
            run ? run.comparisons : 0
          )}</em> сравнений, <em>${seconds}</em> с. Можно повторить.`
        );
      }
      return;
    }

    const displayRun = getDisplayRun();
    if (!displayRun) {
      setTrace("Нажми «Запустить» — и хаос начнёт распадаться.");
      return;
    }

    if (state.mode === "race" && state.winner && !allRunsDone()) {
      const winner = state.winner;
      setTrace(
        `<span class="trace-prefix">${winner.name.toUpperCase()}</span> финишировал первым за <em>${formatTime(
          (state.winnerElapsedMs || 0) / 1000
        )}</em> с. Остальные всё ещё в пути.`
      );
      return;
    }

    const prefix = state.mode === "race" ? displayRun.name : "";
    const pausedPrefix = state.phase === "paused" ? "Пауза · " : "";
    setTrace(
      `${pausedPrefix}${eventToTrace(displayRun.lastEvent, prefix)}`
    );
  }

  function updateMetrics() {
    let comparisons = 0;
    let moves = 0;

    for (const run of state.runs) {
      comparisons += run.comparisons;
      moves += run.moves;
    }

    els.metricComparisons.textContent = formatCount(comparisons);
    els.metricMoves.textContent = formatCount(moves);
    els.metricMovesLabel.textContent =
      state.mode === "race"
        ? "Движения"
        : ALGORITHMS[state.algorithm].moveLabel;

    const seconds = getElapsedSeconds();
    els.metricTime.textContent = formatTime(seconds);
  }

  function updateTimeOnly() {
    const seconds = getElapsedSeconds();
    els.metricTime.textContent = formatTime(seconds);
  }

  function updateProgress() {
    let progress = 0;

    if (state.mode === "race") {
      if (state.runs.length) {
        progress =
          state.runs.reduce(
            (sum, run) =>
              sum +
              (run.events.length
                ? clamp(run.idx / run.events.length, 0, 1)
                : 1),
            0
          ) / state.runs.length;
      }
    } else {
      const run = state.runs[0];
      if (run && run.events.length) {
        progress = clamp(run.idx / run.events.length, 0, 1);
      } else if (state.phase === "done") {
        progress = 1;
      }
    }

    const percent = Math.round(progress * 100);
    if (state.lastFillState !== String(percent)) {
      state.lastFillState = String(percent);
      els.progressRing.style.setProperty("--progress", String(percent));
      els.progressRing.setAttribute("aria-valuenow", String(percent));
      els.progressValue.textContent = String(percent);
    }
  }

  function renderCodeContext(algorithmKey, activeLine) {
    const algorithm = ALGORITHMS[algorithmKey];
    if (!algorithm) return;

    const cacheKey = `${algorithmKey}:${activeLine || 0}`;
    if (cacheKey === state.lastCodeKey) return;
    state.lastCodeKey = cacheKey;

    els.codeFile.textContent = algorithm.file;
    const code = algorithm.code;
    const total = code.length;
    let start = 1;

    if (activeLine && activeLine > 0) {
      start = clamp(activeLine - 1, 1, Math.max(1, total - 2));
    }

    const rows = [];
    for (let line = start; line <= Math.min(total, start + 2); line++) {
      const isActive = line === activeLine;
      rows.push(
        `<div class="code-row${isActive ? " is-active" : ""}"><span>${String(
          line
        ).padStart(2, "0")}</span><code>${escapeHTML(code[line - 1])}</code></div>`
      );
    }

    els.codeContext.innerHTML = rows.join("");
  }

  function updateCode() {
    const displayRun = getDisplayRun();
    let key;
    let line = null;

    if (state.mode === "race") {
      key = displayRun ? displayRun.key : "bubble";
      line = displayRun?.lastEvent?.line ?? null;
    } else {
      key = state.algorithm;
      line = displayRun?.lastEvent?.line ?? null;
    }

    renderCodeContext(key, line);
  }

  function paintBar(bar, value, active, pivot, settled) {
    const height = `${heightFor(value).toFixed(2)}%`;
    if (bar.style.height !== height) bar.style.height = height;
    if (bar.dataset.value !== String(value)) {
      bar.dataset.value = String(value);
    }

    const color = colorFor(value);
    if (bar.dataset.color !== color) {
      bar.dataset.color = color;
      bar.style.setProperty("--c", color);
    }

    bar.classList.toggle("is-active", Boolean(active));
    bar.classList.toggle("is-pivot", Boolean(pivot));
    bar.classList.toggle("is-settled", Boolean(settled));
  }

  function updateRaceLane(key, run) {
    const lane = laneEls.get(key);
    if (!lane) return;

    const values = run ? run.arr : state.base;
    const finished = Boolean(run && run.done);
    const active = new Set(
      run && !finished ? run.activeIndices || [] : []
    );
    const pivot = run && !finished ? run.pivotIndex : -1;
    const settled = run
      ? finished || run.settled
      : new Set();

    for (let i = 0; i < lane.barEls.length; i++) {
      paintBar(
        lane.barEls[i],
        values[i],
        active.has(i),
        pivot === i,
        settled instanceof Set ? settled.has(i) : Boolean(settled)
      );
    }

    lane.stats.comparisons.textContent = formatCount(
      run ? run.comparisons : 0
    );
    lane.stats.moves.textContent = formatCount(run ? run.moves : 0);

    const progress = run && run.events.length
      ? clamp(run.idx / run.events.length, 0, 1)
      : 0;
    const percent = Math.round(progress * 100);
    lane.pct.textContent = `${percent}%`;
    lane.progressFill.style.width = `${percent}%`;

    lane.lane.classList.toggle("is-done", finished);
    lane.lane.classList.toggle(
      "is-winner",
      Boolean(run && state.winner === run)
    );

    if (finished && run.rank) {
      lane.rank.textContent = String(run.rank);
      lane.rank.classList.remove("is-pending");
      lane.rank.setAttribute("aria-label", `Место ${run.rank}`);
    } else {
      lane.rank.textContent = "";
      lane.rank.classList.add("is-pending");
      lane.rank.setAttribute("aria-label", "В забеге");
    }

    lane.barsContainer.setAttribute(
      "aria-label",
      `${ALGORITHMS[key].name} Sort, ${percent}%`
    );
  }

  function renderFrame() {
    if (state.mode === "solo") {
      const run = state.runs[0];
      const values = run ? run.arr : state.base;
      const finished = Boolean(run && run.done);
      const active = new Set(run && !finished ? run.activeIndices || [] : []);
      const pivot = run && !finished ? run.pivotIndex : -1;

      for (let i = 0; i < soloBarEls.length; i++) {
        paintBar(
          soloBarEls[i],
          values[i],
          active.has(i),
          pivot === i,
          finished || Boolean(run && run.settled.has(i))
        );
      }
    } else {
      for (const key of ALGO_ORDER) {
        const run = state.runs.find((item) => item.key === key);
        updateRaceLane(key, run);
      }
    }

    updateMetrics();
    updateProgress();
    updateTrace();
    updateCode();
  }

  /* ------------------------------------------------------------
     Algorithm lifecycle
     ------------------------------------------------------------ */

  function prepareRuns() {
    const keys = state.mode === "race" ? ALGO_ORDER : [state.algorithm];

    state.runs = keys.map((key) => {
      const algorithm = ALGORITHMS[key];
      const array = state.base.slice();
      const events = algorithm.advance(array.slice());
      return {
        key,
        name: algorithm.name,
        events,
        idx: 0,
        arr: array,
        comparisons: 0,
        moves: 0,
        done: false,
        rank: 0,
        lastEvent: null,
        activeIndices: [],
        pivotIndex: -1,
        settled: new Set(),
      };
    });

    state.winner = null;
    state.finishedCount = 0;
    state.credit = 0;
    state.pendingSound = null;
  }

  function applyEvent(run) {
    if (run.idx >= run.events.length) return;

    const event = run.events[run.idx];
    run.idx++;
    run.lastEvent = event;
    run.activeIndices = [];

    switch (event.type) {
      case "compare":
        run.comparisons++;
        run.activeIndices = event.indices || [];
        run.pivotIndex = Number.isInteger(event.pivotIndex)
          ? event.pivotIndex
          : -1;
        break;
      case "swap": {
        const [i, j] = event.indices;
        const left = run.arr[i];
        run.arr[i] = run.arr[j];
        run.arr[j] = left;
        run.moves++;
        run.activeIndices = event.indices;
        run.pivotIndex = Number.isInteger(event.pivotIndex)
          ? event.pivotIndex
          : -1;
        break;
      }
      case "write":
        run.arr[event.index] = event.value;
        run.moves++;
        run.activeIndices = [event.index];
        run.pivotIndex = -1;
        break;
      case "pivot":
        run.pivotIndex = event.index;
        run.activeIndices = [event.index];
        break;
      case "settle":
        run.settled.add(event.index);
        run.activeIndices = [event.index];
        run.pivotIndex = -1;
        break;
      case "done":
        run.activeIndices = [];
        run.pivotIndex = -1;
        break;
      default:
        break;
    }

    const soundValue =
      event.value ?? event.a ?? event.b ?? (event.indices ? 50 : 50);
    const soundIndex =
      event.index ??
      (event.indices ? event.indices[0] : 0) ??
      0;

    state.pendingSound = {
      value: soundValue,
      type: event.type,
      index: soundIndex,
      lane: state.runs.indexOf(run),
    };
  }

  function completeRun(run) {
    if (run.done) return;
    run.done = true;
    run.activeIndices = [];
    run.pivotIndex = -1;

    for (let i = 0; i < run.arr.length; i++) {
      run.settled.add(i);
    }

    if (state.mode === "race") {
      run.rank = ++state.finishedCount;
      if (!state.winner) {
        state.winner = run;
        state.winnerElapsedMs = getElapsedMs(performance.now());
        announce(`${run.name} Sort финиширует первым.`);
      }
    } else {
      run.rank = 1;
      state.winner = run;
    }
  }

  function advanceRuns(steps) {
    let processed = 0;

    for (let step = 0; step < steps; step++) {
      let progressed = false;

      for (const run of state.runs) {
        if (run.idx < run.events.length) {
          applyEvent(run);
          processed++;
          progressed = true;

          if (run.idx >= run.events.length) {
            completeRun(run);
          }
        }
      }

      if (allRunsDone()) break;
      if (!progressed) break;
    }

    if (state.pendingSound) {
      sound.play(state.pendingSound);
      state.pendingSound = null;
    }

    return processed;
  }

  function tick(now) {
    if (state.phase !== "running") return;

    const previous = state.lastFrame || now;
    const delta = Math.min(80, Math.max(0, now - previous));
    state.lastFrame = now;

    state.credit += (opsPerSecond() * delta) / 1000;
    let steps = Math.floor(state.credit);
    state.credit -= steps;
    steps = Math.min(steps, 720);

    if (steps > 0) {
      advanceRuns(steps);
    }

    if (allRunsDone()) {
      finishRun();
      return;
    }

    renderFrame();
    state.rafId = window.requestAnimationFrame(tick);
  }

  function startRun() {
    if (state.phase === "paused") {
      resumeRun();
      return;
    }

    if (state.phase === "running") return;

    if (state.phase === "done") {
      resetRun({ animate: false });
    }

    prepareRuns();
    state.phase = "running";
    state.elapsedBase = 0;
    state.resumedAt = performance.now();
    state.lastFrame = state.resumedAt;
    state.credit = 0;
    state.pendingSound = null;
    state.lastTraceHTML = "";
    state.lastCodeKey = "";

    updatePhaseUI();
    updateTrace();
    updateMetrics();
    updateProgress();

    if (state.soundOn) sound.startChime();

    announce(
      state.mode === "race"
        ? "Гонка началась. Три алгоритма сортируют одинаковый массив."
        : `${ALGORITHMS[state.algorithm].name} Sort запущен.`
    );

    if (window.matchMedia("(max-width: 1080px)").matches) {
      window.requestAnimationFrame(() => {
        const workspace = document.querySelector(".workspace");
        if (!workspace) return;
        const top =
          workspace.getBoundingClientRect().top + window.scrollY - 74;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        });
      });
    }

    state.rafId = window.requestAnimationFrame(tick);
  }

  function pauseRun() {
    if (state.phase !== "running") return;

    const now = performance.now();
    state.elapsedBase += Math.max(0, now - state.resumedAt);
    state.phase = "paused";
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;

    updatePhaseUI();
    updateMetrics();
    updateProgress();
    updateTrace();
    updateCode();
    announce("Сортировка приостановлена.");
  }

  function resumeRun() {
    if (state.phase !== "paused") return;

    state.phase = "running";
    state.lastFrame = performance.now();
    state.resumedAt = state.lastFrame;
    state.credit = 0;

    updatePhaseUI();
    updateTrace();
    announce("Сортировка продолжается.");
    state.rafId = window.requestAnimationFrame(tick);
  }

  function finishRun() {
    if (state.phase === "done") return;

    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;

    const now = performance.now();
    if (state.phase === "running") {
      state.elapsedBase += Math.max(0, now - state.resumedAt);
    }
    state.phase = "done";
    state.finishedAt = now;
    state.winner = state.winner || state.runs.find((run) => run.done) || state.runs[0];

    if (state.winner && !state.winner.done) {
      state.winner.done = true;
    }

    if (state.mode === "race") {
      const doneRuns = state.runs.filter((run) => run.done);
      if (doneRuns.length === state.runs.length) {
        state.finishedCount = doneRuns.length;
      }
    }

    updatePhaseUI();
    renderFrame();

    const seconds = formatTime(state.elapsedBase / 1000);
    if (state.mode === "race" && state.winner) {
      const winnerSeconds = formatTime(
        (state.winnerElapsedMs || state.elapsedBase || 0) / 1000
      );
      els.finishText.textContent = `${state.winner.name} выигрывает · ${winnerSeconds} с`;
    } else {
      els.finishText.textContent = `Отсортировано · ${seconds} с`;
    }

    if (state.mode === "solo") {
      els.bars.classList.remove("is-entering");
      els.bars.classList.add("is-complete");
    } else {
      els.lanes.classList.remove("is-entering");
      els.lanes.classList.add("is-complete");
    }

    els.arena.classList.add("is-complete");
    els.finishPill.classList.add("is-visible");

    updateMetrics();

    launchSparks();
    if (state.soundOn) sound.success();

    if (state.mode === "race" && state.winner) {
      announce(
        `Гонка завершена. ${state.winner.name} Sort победил за ${seconds} секунд.`
      );
    } else {
      announce(
        `Массив отсортирован за ${seconds} секунд. Сравнений: ${
          state.runs[0]?.comparisons || 0
        }.`
      );
    }
  }

  function stepOnce() {
    if (state.phase === "running") {
      pauseRun();
    }

    if (state.phase === "done") {
      resetRun({ animate: false });
    }

    if (!state.runs.length) {
      prepareRuns();
      state.phase = "paused";
      state.elapsedBase = 0;
      state.elapsedBase = 0;
      updatePhaseUI();
    }

    if (state.phase !== "paused") {
      state.phase = "paused";
      updatePhaseUI();
    }

    advanceRuns(1);

    if (allRunsDone()) {
      finishRun();
      return;
    }

    state.lastTraceHTML = "";
    state.lastCodeKey = "";
    renderFrame();
    updateTrace();
    announce(`Шаг выполнен.`);
  }

  function resetRun({ animate = true } = {}) {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    state.runs = [];
    state.winner = null;
    state.finishedCount = 0;
    state.elapsedBase = 0;
    state.resumedAt = 0;
    state.lastFrame = 0;
    state.credit = 0;
    state.phase = "idle";
    state.pendingSound = null;
    state.winnerElapsedMs = 0;
    state.lastTraceHTML = "";
    state.lastCodeKey = "";
    state.lastFillState = "";

    els.arena.classList.remove("is-complete");
    els.bars.classList.remove("is-complete");
    els.lanes.classList.remove("is-complete");
    els.sparks.innerHTML = "";
    els.finishPill.classList.remove("is-visible");
    els.finishText.textContent = "Массив отсортирован";

    mountCurrentView(animate);
    updatePhaseUI();
    updateProgress();
    renderFrame();
    announce(
      state.mode === "race"
        ? "Режим гонки готов. Нажмите «Начать гонку»."
        : "Визуализация сброшена."
    );
  }

  /* ------------------------------------------------------------
     User actions
     ------------------------------------------------------------ */

  function togglePlay() {
    if (state.phase === "running") {
      pauseRun();
    } else if (state.phase === "paused") {
      resumeRun();
    } else if (state.phase === "done") {
      resetRun({ animate: false });
      startRun();
    } else {
      startRun();
    }
  }

  function chooseAlgorithm(key) {
    if (!ALGORITHMS[key]) return;

    if (state.mode === "solo" && state.algorithm === key) {
      return;
    }

    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    state.algorithm = key;
    state.mode = "solo";

    updateAlgoUI();
    updateModeUI();
    resetRun({ animate: true });
    announce(`Выбран ${ALGORITHMS[key].name} Sort.`);
  }

  function chooseMode(mode) {
    if (mode !== "solo" && mode !== "race") return;
    if (state.mode === mode) return;

    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    state.mode = mode;

    updateModeUI();
    resetRun({ animate: true });
    announce(
      mode === "race"
        ? "Режим гонки. Все три алгоритма стартуют одновременно."
        : "Режим соло. Выберите алгоритм слева."
    );
  }

  function changeSize(nextSize) {
    const size = clamp(Number(nextSize) || 42, 8, 200);
    if (size === state.size) {
      updateSizeUI();
      return;
    }

    state.size = size;
    updateSizeUI();
    regenerateArray({ animate: false });
  }

  function changeSpeed(nextSpeed) {
    state.speed = clamp(Number(nextSpeed) || 58, 1, 100);
    updateSpeedUI();
    state.credit = 0;
  }

  function updateSizeUI() {
    els.sizeRange.value = String(state.size);
    els.sizeOutput.textContent = String(state.size);
    const percent = ((state.size - 8) / (200 - 8)) * 100;
    els.sizeRange.style.setProperty("--fill", `${percent}%`);
  }

  function updateSpeedUI() {
    els.speedRange.value = String(state.speed);
    els.speedOutput.textContent = formatCount(opsPerSecond());
    const percent = ((state.speed - 1) / 99) * 100;
    els.speedRange.style.setProperty("--fill", `${percent}%`);
  }

  function regenerateArray({ animate = true } = {}) {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    setArray(generateArray(state.size));
    state.phase = "idle";
    state.runs = [];
    state.winner = null;
    state.finishedCount = 0;
    state.winnerElapsedMs = 0;
    state.elapsedBase = 0;
    state.pendingSound = null;
    state.lastTraceHTML = "";
    state.lastCodeKey = "";
    state.lastFillState = "";
    els.arena.classList.remove("is-complete");
    state.credit = 0;

    updateArrayInfo();
    mountCurrentView(animate);
    updatePhaseUI();
    renderFrame();
    announce("Новый массив готов.");
  }

  function shuffleArray() {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    state.runs = [];
    state.winner = null;
    state.finishedCount = 0;
    state.winnerElapsedMs = 0;
    state.elapsedBase = 0;
    state.phase = "idle";
    state.lastTraceHTML = "";
    state.lastCodeKey = "";
    state.lastFillState = "";
    state.credit = 0;

    setArray(generateArray(state.size));
    updateArrayInfo();

    els.arena.classList.remove("is-complete");
    els.finishPill.classList.remove("is-visible");
    els.sparks.innerHTML = "";
    updatePhaseUI();
    mountCurrentView(true);
    renderFrame();
    announce("Перемешано. Новый порядок ещё предстоит найти.");

    if (!prefersReducedMotion.matches && els.shuffleBtn.animate) {
      els.shuffleBtn.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(180deg)" },
        ],
        {
          duration: 420,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        }
      );
    }
  }

  function resetToStart() {
    if (!state.runs.length && state.phase === "idle") {
      renderFrame();
      announce("Массив уже в исходном состоянии.");
      return;
    }

    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    resetRun({ animate: true });
    announce("Возвращаемся к исходному хаосу.");
  }

  function scrollToConsole() {
    const behavior = prefersReducedMotion.matches ? "auto" : "smooth";
    els.console.scrollIntoView({ behavior, block: "start" });
  }

  function launchAlgorithm(key) {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    state.algorithm = key;
    state.mode = "solo";
    updateAlgoUI();
    updateModeUI();
    resetRun({ animate: true });
    scrollToConsole();
    window.setTimeout(() => {
      if (state.phase === "idle") startRun();
    }, 620);
  }

  function launchRace() {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;

    state.mode = "race";
    state.algorithm = "bubble";
    updateModeUI();
    updateAlgoUI();

    if (state.size < 60) {
      state.size = 120;
      updateSizeUI();
      setArray(generateArray(state.size));
      updateArrayInfo();
    }

    if (state.speed < 72) {
      state.speed = 78;
      updateSpeedUI();
    }

    resetRun({ animate: !prefersReducedMotion.matches });

    if (!state.soundOn) {
      els.soundBtn.classList.add("is-nudged");
      window.setTimeout(() => els.soundBtn.classList.remove("is-nudged"), 850);
    }

    scrollToConsole();
    window.setTimeout(() => {
      if (state.phase === "idle") startRun();
    }, 640);
  }

  function markNudgeSound() {
    /* reserved for subtle guidance */
  }

  /* ------------------------------------------------------------
     Sound synthesis
     ------------------------------------------------------------ */

  const sound = {
    ctx: null,
    master: null,
    enabled: false,
    lastPing: 0,

    init() {
      if (this.ctx) return;

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.3;
      this.master.connect(this.ctx.destination);
    },

    setEnabled(enabled) {
      if (enabled) {
        this.init();
        if (!this.ctx) {
          state.soundOn = false;
          updateSoundUI();
          return;
        }
        if (this.ctx.state === "suspended") this.ctx.resume();
        this.enabled = true;
        this.startChime();
      } else {
        this.enabled = false;
      }

      state.soundOn = enabled;
      updateSoundUI();
    },

    play(event) {
      if (!this.enabled || !this.ctx || !event) return;

      const now = this.ctx.currentTime;
      if (now - this.lastPing < 0.045) return;
      this.lastPing = now;

      const rawValue = Number(
        event.value ?? event.a ?? event.b ?? 50
      );
      const normalized = Number.isFinite(rawValue)
        ? clamp((rawValue - state.min) / (state.max - state.min || 1), 0, 1)
        : 0.5;

      let frequency = 128 + Math.pow(normalized, 0.72) * 610;
      if (event.type === "swap" || event.type === "write") {
        frequency *= 0.76;
      } else if (event.type === "pivot") {
        frequency *= 1.34;
      } else if (event.type === "settle") {
        frequency *= 1.12;
      }

      this.tone(frequency, {
        duration: event.type === "compare" ? 0.085 : 0.13,
        volume: event.type === "compare" ? 0.035 : 0.055,
        type: event.type === "compare" ? "sine" : "triangle",
        pan: this.panFor(event),
        at: now,
      });
    },

    panFor(event) {
      if (!this.ctx || !this.ctx.createStereoPanner) return 0;
      const fraction = clamp((event.index || 0) / Math.max(1, state.size - 1), 0, 1);
      const laneOffset = state.mode === "race" ? ((event.lane ?? 1) - 1) * 0.24 : 0;
      return clamp(fraction * 1.4 - 0.7 + laneOffset, -0.85, 0.85);
    },

    tone(frequency, options = {}) {
      if (!this.enabled || !this.ctx) return;

      const {
        duration = 0.2,
        volume = 0.05,
        type = "sine",
        pan = 0,
        at = this.ctx.currentTime,
      } = options;

      const oscillator = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, at);
      if (type === "triangle") {
        oscillator.frequency.exponentialRampToValueAtTime(
          frequency * 0.985,
          at + duration
        );
      }

      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);

      let output = gain;
      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(clamp(pan, -1, 1), at);
        gain.connect(panner);
        panner.connect(this.master);
        output = panner;
      } else {
        gain.connect(this.master);
      }

      oscillator.connect(gain);
      oscillator.start(at);
      oscillator.stop(at + duration + 0.03);
      oscillator.addEventListener("ended", () => {
        try {
          oscillator.disconnect();
          output.disconnect();
        } catch (error) {
          /* already disconnected */
        }
      });
    },

    startChime() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [392, 523.25, 659.25].forEach((frequency, index) => {
        this.tone(frequency, {
          duration: 0.3,
          volume: 0.04,
          type: "sine",
          at: now + index * 0.065,
          pan: (index - 1) * 0.2,
        });
      });
    },

    success() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        this.tone(frequency, {
          duration: 0.85,
          volume: 0.055,
          type: "sine",
          at: now + index * 0.09,
          pan: (index - 1.5) * 0.2,
        });
      });
    },
  };

  function updateSoundUI() {
    els.soundBtn.setAttribute("aria-pressed", String(state.soundOn));
    els.soundBtn.setAttribute(
      "aria-label",
      state.soundOn
        ? "Выключить звук визуализации"
        : "Включить звук визуализации"
    );
    els.soundLabel.textContent = state.soundOn ? "звук: вкл" : "звук";
    els.soundBtn.title = state.soundOn
      ? "Выключить звук (M)"
      : "Включить звук (M)";
  }

  function toggleSound() {
    const next = !state.soundOn;
    sound.setEnabled(next);
    announce(next ? "Звук включён." : "Звук выключен.");
  }

  /* ------------------------------------------------------------
     Confetti
     ------------------------------------------------------------ */

  function launchSparks() {
    if (prefersReducedMotion.matches) return;
    els.sparks.innerHTML = "";

    const colors = ["#d9ff3e", "#ff5c35", "#a58bff", "#f2eee4", "#8ad8ff"];
    const fragment = document.createDocumentFragment();
    const count = state.mode === "race" ? 32 : 22;

    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "spark";
      spark.style.setProperty("--x", `${8 + Math.random() * 84}%`);
      spark.style.setProperty("--dx", `${(Math.random() - 0.5) * 210}px`);
      spark.style.setProperty("--dy", `${-80 - Math.random() * 220}px`);
      spark.style.setProperty("--rotate", `${Math.random() * 180}deg`);
      spark.style.setProperty("--duration", `${1 + Math.random() * 0.75}s`);
      spark.style.setProperty("--delay", `${Math.random() * 0.18}s`);
      spark.style.setProperty(
        "--color",
        colors[Math.floor(Math.random() * colors.length)]
      );
      fragment.appendChild(spark);
    }

    els.sparks.appendChild(fragment);
    window.setTimeout(() => {
      els.sparks.innerHTML = "";
    }, 2000);
  }

  /* ------------------------------------------------------------
     Chart
     ------------------------------------------------------------ */

  function buildChart() {
    if (!els.chartWrap) return;

    const width = 540;
    const height = 300;
    const pad = { left: 44, right: 68, top: 26, bottom: 34 };
    const maxN = 64;
    const yMax = 4096;

    const x = (n) =>
      pad.left + (n / maxN) * (width - pad.left - pad.right);
    const y = (value) =>
      height - pad.bottom - (value / yMax) * (height - pad.top - pad.bottom);

    const curve = (fn) => {
      const points = [];
      for (let n = 1; n <= maxN; n++) {
        points.push(
          `${n === 1 ? "M" : "L"}${x(n).toFixed(1)},${y(fn(n)).toFixed(1)}`
        );
      }
      return points.join(" ");
    };

    const bubbleLine = curve((n) => n * n);
    const mergeLine = curve((n) => n * Math.log2(Math.max(2, n)));
    const quickLine = curve((n) => 1.28 * n * Math.log2(Math.max(2, n)));

    const bubbleArea = `${bubbleLine} L${x(maxN).toFixed(1)},${y(
      0
    ).toFixed(1)} L${x(1).toFixed(1)},${y(0).toFixed(1)} Z`;

    const gridY = [0, 1024, 2048, 3072, 4096];
    const gridLabels = ["0", "1k", "2k", "3k", "4 096"];
    const gridX = [8, 32, 64];

    const yGrid = gridY
      .map(
        (value, index) =>
          `<line x1="${pad.left}" y1="${y(value)}" x2="${
            width - pad.right
          }" y2="${y(value)}"></line>
           <text x="${pad.left - 9}" y="${
            y(value) + 2.5
          }" text-anchor="end" class="chart-axis-label">${gridLabels[index]}</text>`
      )
      .join("");

    const xGrid = gridX
      .map(
        (value) =>
          `<line x1="${x(value)}" y1="${pad.top}" x2="${x(value)}" y2="${
            height - pad.bottom
          }" opacity=".55"></line>
           <text x="${x(value)}" y="${
            height - pad.bottom + 16
          }" text-anchor="middle" class="chart-axis-label">${value}</text>`
      )
      .join("");

    const endLabel = (label, value, dy, color) =>
      `<text x="${x(maxN) + 8}" y="${
        y(value) + dy
      }" class="chart-end-label" fill="${color}">${label}</text>
       <circle cx="${x(maxN)}" cy="${y(value)}" r="2.3" fill="${color}"></circle>`;

    const svg = `
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="График роста количества операций: Bubble растёт квадратично, Merge и Quick — как n log n.">
        <defs>
          <linearGradient id="bubbleFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff5c35" stop-opacity=".18"/>
            <stop offset="100%" stop-color="#ff5c35" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="bubbleStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ff5c35"/>
            <stop offset="100%" stop-color="#ff9d35"/>
          </linearGradient>
        </defs>
        <g class="chart-grid">
          ${yGrid}
          ${xGrid}
          <line x1="${pad.left}" y1="${height - pad.bottom}" x2="${
      width - pad.right
    }" y2="${height - pad.bottom}" stroke="rgba(242,238,228,.2)"></line>
        </g>
        <path d="${bubbleArea}" fill="url(#bubbleFill)" class="chart-area"></path>
        <path d="${bubbleLine}" class="chart-line chart-line--bubble" pathLength="1" stroke="url(#bubbleStroke)"></path>
        <path d="${mergeLine}" class="chart-line chart-line--merge" pathLength="1"></path>
        <path d="${quickLine}" class="chart-line chart-line--quick" pathLength="1"></path>
        ${endLabel("4 096", 4096, -7, "#ff8b4b")}
        ${endLabel("≈ 492", 1.28 * 64 * 6, -7, "#a58bff")}
        ${endLabel("384", 64 * 6, 13, "#d9ff3e")}
        <text x="${width - pad.right + 14}" y="${
      height - pad.bottom + 16
    }" class="chart-axis-label">n</text>
      </svg>
    `;

    els.chartWrap.innerHTML = svg;
    els.chartWrap.setAttribute("role", "img");
    els.chartWrap.setAttribute(
      "aria-label",
      "Рост числа операций: Bubble квадратичный, Merge и Quick почти линейно-логарифмические"
    );
  }

  /* ------------------------------------------------------------
     Cursor, header, reveal
     ------------------------------------------------------------ */

  function initCursor() {
    if (!finePointer.matches || prefersReducedMotion.matches) return;
    if (!els.cursorDot || !els.cursorRing) return;

    document.documentElement.classList.add("has-custom-cursor");
    els.cursorDot.style.opacity = "0";
    els.cursorRing.style.opacity = "0";

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let ringX = pointerX;
    let ringY = pointerY;
    let isVisible = false;

    const setVisible = (visible) => {
      isVisible = visible;
      els.cursorDot.style.opacity = visible ? "1" : "0";
      els.cursorRing.style.opacity = visible ? "1" : "0";
    };

    const onMove = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      els.cursorDot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;

      if (!isVisible) setVisible(true);

      const interactive = event.target.closest(
        "a, button, input, label, [data-cursor='hover']"
      );
      els.cursorRing.classList.toggle("is-hover", Boolean(interactive));
    };

    const loop = () => {
      ringX += (pointerX - ringX) * 0.16;
      ringY += (pointerY - ringY) * 0.16;
      els.cursorRing.style.transform = `translate3d(${ringX.toFixed(
        2
      )}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      window.requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", () => {
      els.cursorRing.classList.add("is-down");
    });
    window.addEventListener("pointerup", () => {
      els.cursorRing.classList.remove("is-down");
    });
    document.addEventListener("pointerleave", () => setVisible(false));
    document.addEventListener("pointerenter", () => setVisible(true));

    window.requestAnimationFrame(loop);
  }

  function initScrollUI() {
    const sections = $$("main section[id]");
    const navLinks = $$(".nav-link");
    let scheduled = false;

    const update = () => {
      scheduled = false;
      const scrollY = window.scrollY || window.pageYOffset;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;

      els.header.classList.toggle("is-scrolled", scrollY > 22);

      if (els.scrollProgress) {
        const progress = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
        els.scrollProgress.style.transform = `scaleX(${progress.toFixed(
          4
        )})`;
      }

      let activeId = "";
      for (const section of sections) {
        if (section.offsetTop - 190 <= scrollY) activeId = section.id;
      }

      navLinks.forEach((link) => {
        link.classList.toggle(
          "is-active",
          Boolean(activeId) && link.dataset.section === activeId
        );
      });
    };

    const onScroll = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  function initReveals() {
    const revealNodes = $$("[data-reveal]");
    if (!("IntersectionObserver" in window) || prefersReducedMotion.matches) {
      revealNodes.forEach((node) => node.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );

    revealNodes.forEach((node) => observer.observe(node));
  }

  function replayCurrentViewEntrance() {
    if (prefersReducedMotion.matches) return;

    if (state.mode === "race") {
      els.lanes.classList.remove("is-entering");
      void els.lanes.offsetWidth;
      els.lanes.classList.add("is-entering");
      window.clearTimeout(laneEntranceTimer);
      laneEntranceTimer = window.setTimeout(() => {
        els.lanes.classList.remove("is-entering");
      }, 1200);
    } else {
      els.bars.classList.remove("is-entering");
      void els.bars.offsetWidth;
      els.bars.classList.add("is-entering");
      window.clearTimeout(entranceTimer);
      entranceTimer = window.setTimeout(() => {
        els.bars.classList.remove("is-entering");
      }, 1200);
    }
  }

  function initConsoleEntrance() {
    if (!("IntersectionObserver" in window) || prefersReducedMotion.matches) {
      return;
    }

    let played = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || played) return;
        played = true;
        observer.disconnect();
        if (state.phase === "idle") {
          replayCurrentViewEntrance();
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(els.console);
  }

  function initBoot() {
    if (!els.boot) {
      document.body.classList.remove("is-booting");
      document.body.classList.add("is-ready");
      return;
    }

    const reduced = prefersReducedMotion.matches;
    const duration = reduced ? 220 : 880;
    const startedAt = performance.now();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;

      els.boot.classList.add("is-leaving");
      els.bootPercent.textContent = "100";
      els.bootBar.style.transform = "scaleX(1)";
      document.body.classList.add("is-ready");
      document.body.classList.remove("is-booting");

      window.setTimeout(() => {
        if (els.boot) {
          els.boot.hidden = true;
          els.boot.setAttribute("aria-hidden", "true");
        }
      }, reduced ? 240 : 900);
    };

    const paint = (now) => {
      const progress = clamp((now - startedAt) / duration, 0, 1);
      els.bootPercent.textContent = String(Math.round(progress * 100)).padStart(
        3,
        "0"
      );
      els.bootBar.style.transform = `scaleX(${progress.toFixed(3)})`;

      if (progress < 1 && !finished) {
        window.requestAnimationFrame(paint);
      } else {
        finish();
      }
    };

    window.requestAnimationFrame(paint);
    window.setTimeout(finish, reduced ? 450 : 1600);
  }

  /* ------------------------------------------------------------
     Self-test
     ------------------------------------------------------------ */

  function simulateTrace(events, input) {
    const array = input.slice();
    for (const event of events) {
      if (event.type === "swap") {
        const [i, j] = event.indices;
        [array[i], array[j]] = [array[j], array[i]];
      } else if (event.type === "write") {
        array[event.index] = event.value;
      }
    }
    return array;
  }

  function isSorted(array) {
    for (let i = 1; i < array.length; i++) {
      if (array[i - 1] > array[i]) return false;
    }
    return true;
  }

  function makeTestArray(size, kind) {
    if (kind === "sorted") {
      return Array.from({ length: size }, (_, i) => i + 1);
    }
    if (kind === "reverse") {
      return Array.from({ length: size }, (_, i) => size - i);
    }
    if (kind === "duplicates") {
      return Array.from({ length: size }, (_, i) =>
        [12, 12, 37, 64, 64, 5, 88, 37][i % 8]
      );
    }
    return generateArray(size || 2);
  }

  function runSelfTests() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("selftest")) return;

    const results = [];
    let passed = 0;

    for (const key of ALGO_ORDER) {
      for (const size of [1, 2, 5, 13, 31, 40]) {
        for (const kind of ["random", "sorted", "reverse", "duplicates"]) {
          let ok = false;
          let error = "";
          try {
            const input =
              size === 1 ? [42] : makeTestArray(size, kind);
            const events = ALGORITHMS[key].advance(input.slice());
            const output = simulateTrace(events, input);
            ok = isSorted(output) && output.length === input.length;
            if (!ok) error = `bad output: ${output.join(",")}`;
          } catch (err) {
            error = err && err.message ? err.message : String(err);
          }

          if (ok) passed++;
          results.push({ key, size, kind, ok, error });
        }
      }
    }

    const total = results.length;
    const failures = results.filter((item) => !item.ok);
    document.documentElement.dataset.selftest =
      failures.length === 0 ? "pass" : "fail";

    if (els.selftest) {
      els.selftest.hidden = false;
      els.selftest.textContent = JSON.stringify({
        passed,
        total,
        failures,
      });
    }

    window.__SORTOGRAF_SELFTEST__ = { passed, total, failures };
  }

  /* ------------------------------------------------------------
     Event wiring
     ------------------------------------------------------------ */

  function bindEvents() {
    els.playBtn.addEventListener("click", togglePlay);
    if (els.stageQuickPlay) {
      els.stageQuickPlay.addEventListener("click", togglePlay);
    }
    els.shuffleBtn.addEventListener("click", shuffleArray);
    els.stepBtn.addEventListener("click", stepOnce);
    els.resetBtn.addEventListener("click", resetToStart);
    els.soundBtn.addEventListener("click", toggleSound);

    els.algoButtons.forEach((button) => {
      button.addEventListener("click", () =>
        chooseAlgorithm(button.dataset.algo)
      );
    });

    els.modeButtons.forEach((button) => {
      button.addEventListener("click", () => chooseMode(button.dataset.mode));
    });

    els.sizeRange.addEventListener("input", (event) => {
      changeSize(event.target.value);
    });

    els.speedRange.addEventListener("input", (event) => {
      changeSpeed(event.target.value);
    });

    $$("[data-launch]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        launchAlgorithm(link.dataset.launch);
      });
    });

    const raceShortcut = $("#raceShortcut");
    if (raceShortcut) {
      raceShortcut.addEventListener("click", launchRace);
    }

    const chartRaceBtn = $("#chartRaceBtn");
    if (chartRaceBtn) {
      chartRaceBtn.addEventListener("click", launchRace);
    }

    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : "";

      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        (target && target.closest && target.closest("[contenteditable='true']"))
      ) {
        return;
      }

      if (target && target.closest && target.closest("button, a")) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        togglePlay();
      } else if (event.code === "KeyN") {
        event.preventDefault();
        shuffleArray();
      } else if (event.code === "KeyR") {
        event.preventDefault();
        resetToStart();
      } else if (event.code === "KeyM") {
        event.preventDefault();
        toggleSound();
      } else if (event.code === "KeyG") {
        event.preventDefault();
        chooseMode(state.mode === "race" ? "solo" : "race");
      } else if (event.code === "ArrowRight") {
        event.preventDefault();
        stepOnce();
      } else if (event.code === "Digit1") {
        event.preventDefault();
        chooseAlgorithm("bubble");
      } else if (event.code === "Digit2") {
        event.preventDefault();
        chooseAlgorithm("merge");
      } else if (event.code === "Digit3") {
        event.preventDefault();
        chooseAlgorithm("quick");
      }
    });

    els.arena.addEventListener("pointermove", handleBarHover);
    els.arena.addEventListener("pointerleave", hideBarTip);
    els.arena.addEventListener("pointerdown", hideBarTip);
    window.addEventListener("blur", hideBarTip);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.phase === "running") {
        pauseRun();
      }
    });

    window.addEventListener("beforeunload", () => {
      window.cancelAnimationFrame(state.rafId);
    });

    if (finePointer) {
      const updateCursorMode = () => {
        if (!finePointer.matches || prefersReducedMotion.matches) {
          document.documentElement.classList.remove("has-custom-cursor");
        }
      };
      if (finePointer.addEventListener) {
        finePointer.addEventListener("change", updateCursorMode);
      }
    }
  }

  function handleBarHover(event) {
    const bar = event.target.closest(".bar, .lane__bar");
    if (!bar) {
      hideBarTip();
      return;
    }

    const index = Number(bar.dataset.index);
    const value = Number(bar.dataset.value);
    if (!Number.isFinite(index) || !Number.isFinite(value)) return;

    state.tipIndex = index;

    const arenaRect = els.arena.getBoundingClientRect();
    const x = clamp(event.clientX - arenaRect.left, 44, arenaRect.width - 44);
    const y = event.clientY - arenaRect.top;

    els.barTipIndex.textContent = `[${String(index).padStart(2, "0")}]`;
    els.barTipValue.textContent = String(value).padStart(3, "0");
    els.barTip.style.left = `${x}px`;
    els.barTip.style.top = `${Math.max(32, y)}px`;
    els.barTip.classList.add("is-visible");
  }

  function hideBarTip() {
    if (!els.barTip) return;
    if (state.tipIndex === null) return;
    state.tipIndex = null;
    els.barTip.classList.remove("is-visible");
  }

  function applyCursorState() {
    if (!finePointer.matches || prefersReducedMotion.matches) {
      document.documentElement.classList.remove("has-custom-cursor");
    }
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */

  function init() {
    buildChart();

    state.size = clamp(Number(els.sizeRange?.value) || 42, 8, 200);
    state.speed = clamp(Number(els.speedRange?.value) || 58, 1, 100);

    updateSizeUI();
    updateSpeedUI();
    updateAlgoUI();
    updateModeUI();
    updateSoundUI();

    setArray(generateArray(state.size));
    mountCurrentView(true);
    updatePhaseUI();
    renderFrame();

    // A fresh run should not inherit completion styling from the markup.
    els.arena.classList.remove("is-complete");
    els.bars.classList.remove("is-complete");
    els.lanes.classList.remove("is-complete");

    bindEvents();
    initScrollUI();
    initReveals();
    initConsoleEntrance();
    initCursor();
    initBoot();

    applyCursorState();
    markNudgeSound();
    runSelfTests();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
