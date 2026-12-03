(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const VIEW_W = 760;
  const VIEW_H = 520;

  const SAMPLES = {
    delivery: [
      "5 4 5 1",
      "1 2 3 4 5",
      "1 2 1",
      "2 3 10",
      "3 4 100",
      "4 5 100",
    ].join("\n"),
    infra: ["3 2", "1 2 1", "2 3 2"].join("\n"),
  };

  const state = {
    mode: "delivery",
    delivery: {
      solution: null,
      raf: null,
      markerData: [],
      runId: 0,
    },
    infra: {
      solution: null,
    },
  };

  const dom = {};

  class InputError extends Error {}

  /* ------------------------------------------------------------------ */
  /* Утилиты                                                             */
  /* ------------------------------------------------------------------ */

  function plural(n, forms) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

  function formatNumber(value) {
    if (!Number.isFinite(value)) return "∞";
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  }

  function padOrder(index) {
    return String(index).padStart(2, "0");
  }

  function createSvg(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attrs)) {
      el.setAttribute(name, String(value));
    }
    return el;
  }

  function linePath(a, b) {
    return `M${a.x.toFixed(2)} ${a.y.toFixed(2)}L${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function tokenizeInput(text) {
    const clean = text.replace(/\uFEFF/g, "").trim();
    if (!clean) {
      throw new InputError("Введите данные: поле пустое.");
    }

    const tokens = clean.split(/\s+/);
    return tokens.map((token) => {
      if (!/^[+-]?\d+$/.test(token)) {
        const short = token.length > 18 ? `${token.slice(0, 18)}…` : token;
        throw new InputError(`«${short}» не является целым числом.`);
      }
      const value = Number(token);
      if (!Number.isSafeInteger(value)) {
        throw new InputError("Слишком большое число во входных данных.");
      }
      return value;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Разбор данных                                                       */
  /* ------------------------------------------------------------------ */

  function parseDelivery(text) {
    const values = tokenizeInput(text);
    if (values.length < 4) {
      throw new InputError("Первая строка должна содержать N, M, K и C.");
    }

    const [n, m, k, capital] = values;
    if (n < 2 || n > 1000) {
      throw new InputError("N должно быть от 2 до 1000.");
    }
    if (m < 1 || m > 10000) {
      throw new InputError("M должно быть от 1 до 10000.");
    }
    if (k < 1 || k > n) {
      throw new InputError("K должно быть от 1 до N.");
    }
    if (capital < 1 || capital > n) {
      throw new InputError("Номер столицы C должен быть от 1 до N.");
    }

    const expected = 4 + k + 3 * m;
    if (values.length < expected) {
      throw new InputError(
        `Не хватает данных: нужно значений — ${formatNumber(expected)}, получено — ${formatNumber(values.length)}.`
      );
    }
    if (values.length > expected) {
      throw new InputError(
        `Лишних чисел: ${formatNumber(values.length - expected)}. Проверьте K и M: во второй строке — ровно ${k} номеров городов, далее ${m} дорог по 3 числа. Остальные пункты — деревни.`
      );
    }

    let pos = 4;
    const cities = values.slice(pos, pos + k);
    pos += k;

    const seenCities = new Set();
    for (const city of cities) {
      if (city < 1 || city > n) {
        throw new InputError(`Город ${city} вне диапазона 1…${n}.`);
      }
      if (seenCities.has(city)) {
        throw new InputError(`Город ${city} указан дважды.`);
      }
      seenCities.add(city);
    }

    const roads = [];
    for (let i = 0; i < m; i += 1) {
      const u = values[pos];
      const v = values[pos + 1];
      const time = values[pos + 2];
      pos += 3;
      if (u < 1 || u > n || v < 1 || v > n) {
        throw new InputError(`Дорога ${i + 1}: номера пунктов должны быть от 1 до ${n}.`);
      }
      if (time < 1 || time > 10000) {
        throw new InputError(`Дорога ${i + 1}: время должно быть от 1 до 10000.`);
      }
      roads.push({ id: i, u, v, w: time });
    }

    return { n, m, k, capital, cities, roads };
  }

  function parseInfra(text) {
    const values = tokenizeInput(text);
    if (values.length < 2) {
      throw new InputError("Первая строка должна содержать N и M.");
    }

    const [n, m] = values;
    if (n < 1 || n > 100) {
      throw new InputError("N должно быть от 1 до 100.");
    }
    if (m < 0 || m > 10000) {
      throw new InputError("M должно быть от 0 до 10000.");
    }

    const expected = 2 + 3 * m;
    if (values.length < expected) {
      throw new InputError(
        `Не хватает данных: нужно значений — ${formatNumber(expected)}, получено — ${formatNumber(values.length)}.`
      );
    }
    if (values.length > expected) {
      throw new InputError("Лишние числа после описания дорог.");
    }

    let pos = 2;
    const roads = [];
    for (let i = 0; i < m; i += 1) {
      const u = values[pos];
      const v = values[pos + 1];
      const weight = values[pos + 2];
      pos += 3;
      if (u < 1 || u > n || v < 1 || v > n) {
        throw new InputError(`Дорога ${i + 1}: номера площадок должны быть от 1 до ${n}.`);
      }
      if (weight < 0 || weight > 100) {
        throw new InputError(`Дорога ${i + 1}: длина должна быть от 0 до 100.`);
      }
      roads.push({ id: i, u, v, w: weight });
    }

    return { n, m, roads };
  }

  /* ------------------------------------------------------------------ */
  /* Алгоритмы                                                           */
  /* ------------------------------------------------------------------ */

  class MinHeap {
    constructor() {
      this.items = [];
    }

    get size() {
      return this.items.length;
    }

    push(distance, node) {
      const items = this.items;
      items.push({ distance, node });
      let index = items.length - 1;
      while (index > 0) {
        const parent = (index - 1) >> 1;
        if (items[parent].distance <= items[index].distance) break;
        [items[parent], items[index]] = [items[index], items[parent]];
        index = parent;
      }
    }

    pop() {
      const items = this.items;
      if (items.length === 0) return null;
      const top = items[0];
      const last = items.pop();
      if (items.length > 0 && last) {
        items[0] = last;
        let index = 0;
        while (true) {
          const left = index * 2 + 1;
          const right = left + 1;
          let smallest = index;
          if (left < items.length && items[left].distance < items[smallest].distance) {
            smallest = left;
          }
          if (right < items.length && items[right].distance < items[smallest].distance) {
            smallest = right;
          }
          if (smallest === index) break;
          [items[index], items[smallest]] = [items[smallest], items[index]];
          index = smallest;
        }
      }
      return top;
    }
  }

  function makeGraph(n, roads) {
    const adj = Array.from({ length: n + 1 }, () => []);
    for (const road of roads) {
      adj[road.u].push({ to: road.v, weight: road.w, edgeId: road.id });
      adj[road.v].push({ to: road.u, weight: road.w, edgeId: road.id });
    }
    return { n, roads, adj };
  }

  function dijkstra(graph, source) {
    const dist = new Array(graph.n + 1).fill(Number.POSITIVE_INFINITY);
    const prev = new Int32Array(graph.n + 1);
    const prevEdge = new Int32Array(graph.n + 1);
    const heap = new MinHeap();

    dist[source] = 0;
    heap.push(0, source);

    while (heap.size > 0) {
      const current = heap.pop();
      if (!current) break;
      if (current.distance !== dist[current.node]) continue;

      for (const edge of graph.adj[current.node]) {
        const nextDistance = current.distance + edge.weight;
        if (nextDistance < dist[edge.to]) {
          dist[edge.to] = nextDistance;
          prev[edge.to] = current.node;
          prevEdge[edge.to] = edge.edgeId;
          heap.push(nextDistance, edge.to);
        }
      }
    }

    return { dist, prev, prevEdge };
  }

  function allPairsShortestPaths(graph) {
    const n = graph.n;
    const infinity = Number.POSITIVE_INFINITY;
    const dist = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(infinity));

    for (let i = 1; i <= n; i += 1) dist[i][i] = 0;
    for (const road of graph.roads) {
      if (road.w < dist[road.u][road.v]) {
        dist[road.u][road.v] = road.w;
        dist[road.v][road.u] = road.w;
      }
    }

    for (let k = 1; k <= n; k += 1) {
      const through = dist[k];
      for (let i = 1; i <= n; i += 1) {
        const row = dist[i];
        const toK = row[k];
        if (!Number.isFinite(toK)) continue;
        for (let j = 1; j <= n; j += 1) {
          if (!Number.isFinite(through[j])) continue;
          const candidate = toK + through[j];
          if (candidate < row[j]) row[j] = candidate;
        }
      }
    }

    return dist;
  }

  function computeDeliverySolution(parsed) {
    const graph = makeGraph(parsed.n, parsed.roads);
    const shortest = dijkstra(graph, parsed.capital);
    const { dist, prev, prevEdge } = shortest;

    for (const city of parsed.cities) {
      if (!Number.isFinite(dist[city])) {
        throw new InputError(`До города ${city} невозможно добраться из столицы.`);
      }
    }

    const order = parsed.cities
      .map((city) => ({ city, time: dist[city] }))
      .sort((a, b) => a.time - b.time || a.city - b.city);

    const arrivalIndex = new Map();
    order.forEach((item, index) => arrivalIndex.set(item.city, index + 1));

    const treeEdges = new Set();
    for (let node = 1; node <= parsed.n; node += 1) {
      if (node !== parsed.capital && Number.isFinite(dist[node])) {
        treeEdges.add(prevEdge[node]);
      }
    }

    const maxTime = order[order.length - 1].time;

    return {
      graph,
      parsed,
      dist,
      prev,
      prevEdge,
      order,
      arrivalIndex,
      treeEdges,
      maxTime,
    };
  }

  function computeInfraSolution(parsed) {
    const graph = makeGraph(parsed.n, parsed.roads);
    const matrix = allPairsShortestPaths(graph);

    const eccentricity = new Array(parsed.n + 1).fill(0);
    for (let i = 1; i <= parsed.n; i += 1) {
      let maxDistance = 0;
      for (let j = 1; j <= parsed.n; j += 1) {
        if (matrix[i][j] > maxDistance) maxDistance = matrix[i][j];
      }
      eccentricity[i] = maxDistance;
    }

    let best = 1;
    for (let i = 2; i <= parsed.n; i += 1) {
      if (eccentricity[i] < eccentricity[best]) best = i;
    }

    const fromBest = dijkstra(graph, best);
    const centerDistance = matrix[best];

    const farthest = [];
    for (let i = 1; i <= parsed.n; i += 1) {
      if (centerDistance[i] === eccentricity[best] && eccentricity[best] > 0) {
        farthest.push(i);
      }
    }

    return {
      graph,
      parsed,
      matrix,
      eccentricity,
      best,
      centerDistance,
      fromBest,
      farthest,
      disconnected: !Number.isFinite(eccentricity[best]),
    };
  }

  /* ------------------------------------------------------------------ */
  /* Раскладка графа                                                     */
  /* ------------------------------------------------------------------ */

  function buildRadialLayout(n, distance, source, parent, options = {}) {
    const cx = VIEW_W / 2;
    const cy = VIEW_H / 2;
    const maxRadius = options.maxRadius || 198;
    const maxRings = options.maxRings || 20;
    const spiralStep = options.spiralStep || 2.399963229728653;
    const startAngle = options.startAngle ?? -Math.PI / 2;
    const positions = new Array(n + 1).fill(null);
    const groups = [];
    const zeroNodes = [];
    const unreachable = [];

    positions[source] = { x: cx, y: cy, radius: 0, distance: 0, ring: 0, source: true };

    const finiteNodes = [];
    for (let node = 1; node <= n; node += 1) {
      if (node === source) continue;
      const d = distance[node];
      if (!Number.isFinite(d)) {
        unreachable.push(node);
      } else if (d === 0) {
        zeroNodes.push(node);
      } else {
        finiteNodes.push(node);
      }
    }

    if (finiteNodes.length > 0) {
      finiteNodes.sort((a, b) => distance[a] - distance[b] || a - b);
      const unique = [];
      const byDistance = new Map();
      for (const node of finiteNodes) {
        const d = distance[node];
        if (!byDistance.has(d)) {
          byDistance.set(d, []);
          unique.push(d);
        }
        byDistance.get(d).push(node);
      }

      if (unique.length <= maxRings) {
        unique.forEach((d) => {
          groups.push({ nodes: byDistance.get(d), minDistance: d, maxDistance: d });
        });
      } else {
        const bins = Array.from({ length: maxRings }, () => []);
        finiteNodes.forEach((node, index) => {
          const bin = Math.min(maxRings - 1, Math.floor((index * maxRings) / finiteNodes.length));
          bins[bin].push(node);
        });
        for (const nodes of bins) {
          if (nodes.length === 0) continue;
          let minDistance = Number.POSITIVE_INFINITY;
          let maxDistance = 0;
          for (const node of nodes) {
            minDistance = Math.min(minDistance, distance[node]);
            maxDistance = Math.max(maxDistance, distance[node]);
          }
          groups.push({ nodes, minDistance, maxDistance });
        }
      }
    }

    const ringCount = groups.length;
    const firstRing = ringCount <= 6 ? maxRadius * 0.42 : 46;
    const radii = groups.map((_, index) => {
      if (ringCount === 1) return maxRadius * 0.74;
      return firstRing + ((maxRadius - firstRing) * index) / (ringCount - 1);
    });

    groups.forEach((group, groupIndex) => {
      const radius = radii[groupIndex];
      const nodes = group.nodes;
      const refs = nodes
        .map((node) => {
          const parentId = parent ? parent[node] : 0;
          const parentPosition = parentId ? positions[parentId] : null;
          return {
            node,
            angle: parentPosition ? Math.atan2(parentPosition.y - cy, parentPosition.x - cx) : null,
          };
        })
        .sort((a, b) => {
          if (a.angle === null && b.angle === null) return a.node - b.node;
          if (a.angle === null) return -1;
          if (b.angle === null) return 1;
          return a.angle - b.angle || a.node - b.node;
        });

      const baseAngle = startAngle + groupIndex * spiralStep;
      const count = nodes.length;
      refs.forEach((item, index) => {
        const angle =
          count === 1
            ? baseAngle
            : baseAngle + (Math.PI * 2 * (index + 0.5)) / count;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        positions[item.node] = {
          x,
          y,
          radius,
          distance: distance[item.node],
          ring: groupIndex + 1,
          source: false,
        };
      });

      group.radius = radius;
      group.ring = groupIndex + 1;
    });

    if (zeroNodes.length > 0) {
      const radius = Math.min(34, maxRadius * 0.18);
      zeroNodes.sort((a, b) => a - b);
      zeroNodes.forEach((node, index) => {
        const angle =
          zeroNodes.length === 1
            ? -Math.PI / 2
            : -Math.PI / 2 + (Math.PI * 2 * index) / zeroNodes.length;
        positions[node] = {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          radius,
          distance: 0,
          ring: 0,
          source: false,
        };
      });
    }

    if (unreachable.length > 0) {
      const radius = maxRadius + 9;
      unreachable.sort((a, b) => a - b);
      unreachable.forEach((node, index) => {
        const angle =
          -Math.PI / 2 +
          0.7 +
          (Math.PI * 2 * (index + 0.5)) / Math.max(1, unreachable.length);
        positions[node] = {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          radius,
          distance: Number.POSITIVE_INFINITY,
          ring: ringCount + 1,
          source: false,
        };
      });
    }

    return {
      cx,
      cy,
      maxRadius,
      positions,
      groups,
      unreachable,
      zeroNodes,
    };
  }

  function nodeRadius(n, role) {
    let base;
    if (n <= 6) base = 15;
    else if (n <= 12) base = 13;
    else if (n <= 24) base = 10.5;
    else if (n <= 50) base = 8;
    else if (n <= 100) base = 6.5;
    else if (n <= 200) base = 5.2;
    else if (n <= 400) base = 4.2;
    else base = 3.2;

    if (role === "capital" || role === "center") return base * 1.18;
    if (role === "village") return base * 0.68;
    return base;
  }

  /* ------------------------------------------------------------------ */
  /* Отрисовка SVG                                                       */
  /* ------------------------------------------------------------------ */

  function prepareSvg(svg, titleText) {
    svg.replaceChildren();
    const title = createSvg("title");
    title.textContent = titleText;
    svg.appendChild(title);
    return {
      guide: createSvg("g", { class: "guide-layer" }),
      edges: createSvg("g", { class: "edge-layer" }),
      routes: createSvg("g", { class: "route-layer" }),
      nodes: createSvg("g", { class: "node-layer" }),
    };
  }

  function appendGuideRings(container, layout) {
    const groups = layout.groups.filter((group) => group.radius > 0);
    groups.forEach((group, index) => {
      const ring = createSvg("circle", {
        class:
          "guide-ring" + (index === groups.length - 1 ? " guide-ring-outer" : ""),
        cx: layout.cx,
        cy: layout.cy,
        r: group.radius,
      });
      container.appendChild(ring);
    });
  }

  function fitGraphViewBox(task, solution) {
    if (!solution || !solution.layout) return;
    const svg = task === "delivery" ? dom.graphDelivery : dom.graphInfra;
    const rect = svg.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const aspect = rect.width / rect.height;
    const maxNodeRadius = nodeRadius(solution.parsed.n, "center");
    let maxExtent = 0;
    for (let node = 1; node <= solution.parsed.n; node += 1) {
      const position = solution.layout.positions[node];
      if (!position) continue;
      maxExtent = Math.max(
        maxExtent,
        Math.hypot(position.x - solution.layout.cx, position.y - solution.layout.cy)
      );
    }
    const contentRadius = Math.max(72, maxExtent + maxNodeRadius + 18);
    const halfHeight = contentRadius;
    const halfWidth = contentRadius * aspect;
    const { cx, cy } = solution.layout;

    svg.setAttribute(
      "viewBox",
      `${(cx - halfWidth).toFixed(2)} ${(cy - halfHeight).toFixed(2)} ${(halfWidth * 2).toFixed(2)} ${(halfHeight * 2).toFixed(2)}`
    );
  }

  function edgeWeightLabel(a, b, weight) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy) || 1;
    const offset = 9;
    const x = (a.x + b.x) / 2 - (dy / length) * offset;
    const y = (a.y + b.y) / 2 + (dx / length) * offset;
    return { x, y };
  }

  function renderDelivery(solution) {
    const svg = dom.graphDelivery;
    const layout = buildRadialLayout(
      solution.parsed.n,
      solution.dist,
      solution.parsed.capital,
      solution.prev,
      { maxRadius: 198, maxRings: 20, spiralStep: Math.PI / 3 }
    );
    solution.layout = layout;

    const layers = prepareSvg(
      svg
    );

    appendGuideRings(layers.guide, layout);
    svg.appendChild(layers.guide);

    const treePaths = [];
    const nonTreeSegments = [];
    const showWeights = solution.parsed.m <= 16 && solution.parsed.n <= 80;

    for (const road of solution.graph.roads) {
      const a = layout.positions[road.u];
      const b = layout.positions[road.v];
      if (!a || !b || road.u === road.v) continue;

      if (solution.treeEdges.has(road.id)) {
        treePaths.push({ a, b });
      } else {
        nonTreeSegments.push(linePath(a, b));
      }

      if (showWeights) {
        const point = edgeWeightLabel(a, b, road.w);
        const label = createSvg("text", {
          class: "edge-weight",
          x: point.x,
          y: point.y,
        });
        label.textContent = String(road.w);
        layers.edges.appendChild(label);
      }
    }

    if (nonTreeSegments.length > 0) {
      layers.edges.insertBefore(
        createSvg("path", { class: "edge", d: nonTreeSegments.join("") }),
        layers.edges.firstChild
      );
    }

    for (const { a, b } of treePaths) {
      layers.edges.appendChild(
        createSvg("line", {
          class: "edge edge-tree",
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
        })
      );
    }

    svg.appendChild(layers.edges);

    if (showWeights) {
      // Подписи весов уже добавлены; переносим их поверх линий.
      const labels = [...layers.edges.querySelectorAll(".edge-weight")];
      labels.forEach((label) => layers.edges.appendChild(label));
    }

    svg.appendChild(layers.routes);

    const citySet = new Set(solution.parsed.cities);
    const orderedNodes = [];
    for (let node = 1; node <= solution.parsed.n; node += 1) {
      const isCapital = node === solution.parsed.capital;
      const isCity = citySet.has(node);
      let priority = 0;
      if (isCapital) priority = 2;
      else if (isCity) priority = 1;
      orderedNodes.push({ node, priority });
    }
    orderedNodes.sort((a, b) => a.priority - b.priority || a.node - b.node);

    solution.nodeElements = new Map();

    for (const { node } of orderedNodes) {
      const position = layout.positions[node];
      if (!position) continue;

      const isCapital = node === solution.parsed.capital;
      const isCity = citySet.has(node);
      const role = isCapital ? "capital" : isCity ? "city" : "village";
      const radius = nodeRadius(solution.parsed.n, role);

      let className = "node";
      if (isCapital) className += " node-capital";
      else if (isCity) className += " node-city";
      else className += " node-village";

      const group = createSvg("g", {
        class: className,
        "data-node": node,
        transform: `translate(${position.x.toFixed(2)} ${position.y.toFixed(2)})`,
      });

      if (isCity && !isCapital) {
        group.appendChild(
          createSvg("circle", { class: "node-halo", r: radius + 4.5 })
        );
      }

      group.appendChild(createSvg("circle", { class: "node-core", r: radius }));

      if (isCapital) {
        group.appendChild(
          createSvg("circle", {
            class: "capital-ring" + (isCity ? "" : " is-village"),
            r: radius + 5.5,
          })
        );
      }

      group.appendChild(
        createSvg("circle", { class: "focus-ring", r: radius + 8 })
      );

      const showText =
        solution.parsed.n <= 30 ||
        (isCapital && solution.parsed.n <= 80) ||
        (isCity && radius >= 9);
      if (showText) {
        const text = createSvg("text", {
          class: "node-text",
          "font-size": Math.max(6, Math.min(12.5, radius * 0.78)).toFixed(1),
        });
        text.textContent = String(node);
        group.appendChild(text);
      }

      layers.nodes.appendChild(group);
      solution.nodeElements.set(node, group);
    }

    svg.appendChild(layers.nodes);
    fitGraphViewBox("delivery", solution);
  }

  function colorForEccentricity(value, min, max) {
    if (!Number.isFinite(value)) return "#b5b1a6";
    const t = max > min ? (value - min) / (max - min) : 0;
    const low = [112, 133, 114];
    const mid = [166, 157, 121];
    const high = [181, 112, 83];
    let from;
    let to;
    let local;
    if (t < 0.5) {
      from = low;
      to = mid;
      local = t * 2;
    } else {
      from = mid;
      to = high;
      local = (t - 0.5) * 2;
    }
    const channel = (index) =>
      Math.round(from[index] + (to[index] - from[index]) * local);
    return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
  }

  function renderInfra(solution) {
    const svg = dom.graphInfra;
    const layout = buildRadialLayout(
      solution.parsed.n,
      solution.centerDistance,
      solution.best,
      solution.fromBest.prev,
      { maxRadius: 198, maxRings: 20 }
    );
    solution.layout = layout;

    const layers = prepareSvg(
      svg
    );

    appendGuideRings(layers.guide, layout);
    svg.appendChild(layers.guide);

    const allSegments = [];
    const showWeights = solution.parsed.m <= 20 && solution.parsed.n <= 60;

    for (const road of solution.graph.roads) {
      const a = layout.positions[road.u];
      const b = layout.positions[road.v];
      if (!a || !b || road.u === road.v) continue;
      allSegments.push(linePath(a, b));

      if (showWeights) {
        const point = edgeWeightLabel(a, b, road.w);
        const label = createSvg("text", {
          class: "edge-weight",
          x: point.x,
          y: point.y,
        });
        label.textContent = String(road.w);
        layers.edges.appendChild(label);
      }
    }

    if (allSegments.length > 0) {
      layers.edges.insertBefore(
        createSvg("path", { class: "edge", d: allSegments.join("") }),
        layers.edges.firstChild
      );
    }

    if (showWeights) {
      const labels = [...layers.edges.querySelectorAll(".edge-weight")];
      labels.forEach((label) => layers.edges.appendChild(label));
    }

    const center = layout.positions[solution.best];
    if (center && Number.isFinite(solution.eccentricity[solution.best]) && solution.eccentricity[solution.best] > 0) {
      const farthestLimit = Math.min(solution.farthest.length, 10);
      for (let index = 0; index < farthestLimit; index += 1) {
        const node = solution.farthest[index];
        const position = layout.positions[node];
        if (!position) continue;
        layers.edges.appendChild(
          createSvg("line", {
            class: "edge-farthest",
            x1: center.x,
            y1: center.y,
            x2: position.x,
            y2: position.y,
          })
        );
      }
    }

    svg.appendChild(layers.edges);
    svg.appendChild(layers.routes);

    const finiteEccentricities = [];
    for (let node = 1; node <= solution.parsed.n; node += 1) {
      if (Number.isFinite(solution.eccentricity[node])) {
        finiteEccentricities.push(solution.eccentricity[node]);
      }
    }
    const minEcc = Math.min(...finiteEccentricities);
    const maxEcc = Math.max(...finiteEccentricities);
    const farthestSet = new Set(solution.farthest);

    const orderedNodes = [];
    for (let node = 1; node <= solution.parsed.n; node += 1) {
      orderedNodes.push(node);
    }
    orderedNodes.sort((a, b) => {
      if (a === solution.best) return 1;
      if (b === solution.best) return -1;
      return a - b;
    });

    solution.nodeElements = new Map();

    for (const node of orderedNodes) {
      const position = layout.positions[node];
      if (!position) continue;

      const isCenter = node === solution.best;
      const radius = nodeRadius(solution.parsed.n, isCenter ? "center" : "place");
      const group = createSvg("g", {
        class: "node " + (isCenter ? "node-center" : "node-place"),
        "data-node": node,
        transform: `translate(${position.x.toFixed(2)} ${position.y.toFixed(2)})`,
      });

      const core = createSvg("circle", { class: "node-core", r: radius });
      if (!isCenter) {
        core.setAttribute(
          "fill",
          colorForEccentricity(solution.eccentricity[node], minEcc, maxEcc)
        );
        core.setAttribute("stroke", "#f8f5ee");
        core.setAttribute("stroke-width", "1.5");
      }
      group.appendChild(core);

      if (isCenter) {
        group.appendChild(
          createSvg("circle", { class: "center-ring", r: radius + 6 })
        );
      }

      if (farthestSet.has(node) && !isCenter) {
        group.appendChild(
          createSvg("circle", { class: "far-ring", r: radius + 3.6 })
        );
      }

      group.appendChild(
        createSvg("circle", { class: "focus-ring", r: radius + 8 })
      );

      const showText =
        solution.parsed.n <= 40 || (isCenter && solution.parsed.n <= 100);
      if (showText) {
        const text = createSvg("text", {
          class: "node-text",
          "font-size": Math.max(6, Math.min(12.5, radius * 0.78)).toFixed(1),
        });
        text.textContent = String(node);
        group.appendChild(text);
      }

      layers.nodes.appendChild(group);
      solution.nodeElements.set(node, group);
    }

    svg.appendChild(layers.nodes);
    fitGraphViewBox("infra", solution);
  }

  /* ------------------------------------------------------------------ */
  /* Тултипы и маршруты                                                  */
  /* ------------------------------------------------------------------ */

  function positionTooltip(task, event) {
    const tip = task === "delivery" ? dom.tipDelivery : dom.tipInfra;
    const wrap = task === "delivery" ? dom.canvasDelivery : dom.canvasInfra;
    const rect = wrap.getBoundingClientRect();
    const tipWidth = tip.offsetWidth || 160;
    const tipHeight = tip.offsetHeight || 54;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    let left = x + 15;
    if (left + tipWidth > rect.width - 9) left = x - tipWidth - 15;
    left = clamp(left, 9, Math.max(9, rect.width - tipWidth - 9));

    let top = y - tipHeight / 2;
    top = clamp(top, 9, Math.max(9, rect.height - tipHeight - 9));

    tip.style.transform = "none";
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function showTooltip(task, node, event) {
    const solution = task === "delivery" ? state.delivery.solution : state.infra.solution;
    if (!solution) return;
    const tip = task === "delivery" ? dom.tipDelivery : dom.tipInfra;

    if (task === "delivery") {
      const isCapital = node === solution.parsed.capital;
      const isCity = solution.arrivalIndex.has(node);
      const role = isCapital ? "столица" : isCity ? "город" : "деревня";
      const time = solution.dist[node];
      let html = `<div class="tip-title"><i></i>Пункт ${node}</div>`;
      html += `<div class="tip-line">${role}</div>`;
      html += `<div class="tip-line">от столицы — <b>${formatNumber(time)}</b> мин</div>`;
      if (isCity) {
        html += `<div class="tip-line">в очереди — <b>${solution.arrivalIndex.get(node)}</b></div>`;
      }
      tip.innerHTML = html;
    } else {
      const ecc = solution.eccentricity[node];
      const distance = solution.centerDistance[node];
      let html = `<div class="tip-title"><i></i>Площадка ${node}</div>`;
      html += `<div class="tip-line">макс. расстояние — <b>${formatNumber(ecc)}</b></div>`;
      if (node === solution.best) {
        html += `<div class="tip-line">лучшая площадка</div>`;
      } else {
        html += `<div class="tip-line">от лучшей — <b>${formatNumber(distance)}</b></div>`;
      }
      tip.innerHTML = html;
    }

    tip.classList.add("is-visible");
    positionTooltip(task, event);
  }

  function hideTooltip(task) {
    const tip = task === "delivery" ? dom.tipDelivery : dom.tipInfra;
    tip.classList.remove("is-visible");
  }

  function setNodeFocus(svg, nodeId) {
    svg.querySelectorAll(".node.is-focused").forEach((node) => {
      node.classList.remove("is-focused");
    });
    if (!nodeId) return;
    const target = svg.querySelector(`.node[data-node="${nodeId}"]`);
    if (target) target.classList.add("is-focused");
  }

  function clearRoute(task) {
    const solution = task === "delivery" ? state.delivery.solution : state.infra.solution;
    if (!solution) return;
    const svg = task === "delivery" ? dom.graphDelivery : dom.graphInfra;
    const layer = svg.querySelector(".route-layer");
    if (layer) layer.replaceChildren();
    setNodeFocus(svg, null);
  }

  function showRoute(city) {
    const solution = state.delivery.solution;
    if (!solution) return;
    const svg = dom.graphDelivery;
    const layer = svg.querySelector(".route-layer");
    if (!layer) return;
    layer.replaceChildren();
    setNodeFocus(svg, city);

    const points = [];
    let node = city;
    let guard = 0;
    while (node && guard < solution.parsed.n + 2) {
      const position = solution.layout.positions[node];
      if (!position) break;
      points.push(position);
      if (node === solution.parsed.capital) break;
      node = solution.prev[node];
      guard += 1;
    }

    if (points.length < 2) return;
    points.reverse();
    const path = createSvg("path", {
      class: "route-line",
      d: points
        .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
        .join(""),
    });
    layer.appendChild(path);
  }

  /* ------------------------------------------------------------------ */
  /* Интерфейс задачи 1                                                  */
  /* ------------------------------------------------------------------ */

  function updateDeliveryMeta(parsed) {
    const parts = [
      `${formatNumber(parsed.n)} ${plural(parsed.n, ["пункт", "пункта", "пунктов"])}`,
      `${formatNumber(parsed.m)} ${plural(parsed.m, ["дорога", "дороги", "дорог"])}`,
      `${formatNumber(parsed.k)} ${plural(parsed.k, ["город", "города", "городов"])}`,
    ];
    const villages = parsed.n - parsed.k;
    if (villages > 0) {
      parts.push(
        `${formatNumber(villages)} ${plural(villages, ["деревня", "деревни", "деревень"])}`
      );
    }
    dom.deliveryMeta.textContent = parts.join(" · ");
  }

  function buildArrivalList(solution) {
    const list = dom.arrivalsDelivery;
    list.replaceChildren();
    const total = solution.order.length;
    const maxTimeLength = formatNumber(solution.maxTime).length;
    const timeColumn = Math.ceil(clamp(8 + maxTimeLength * 7.8, 44, 92));
    const arrivalsWrap = list.closest(".arrivals-wrap");
    if (arrivalsWrap) {
      arrivalsWrap.style.setProperty("--time-col", `${timeColumn}px`);
      arrivalsWrap.classList.toggle("has-wide-time", timeColumn > 60);
    }

    solution.order.forEach((item, index) => {
      const row = document.createElement("li");
      row.className = "arrival is-waiting";
      row.dataset.city = String(item.city);
      row.tabIndex = 0;
      row.title = `Показать маршрут до города ${item.city}`;
      row.setAttribute(
        "aria-label",
        `Город ${item.city}, время прибытия ${formatNumber(item.time)} минут`
      );

      const order = document.createElement("span");
      order.className = "arrival-index";
      order.textContent = padOrder(index + 1);

      const cityWrap = document.createElement("span");
      cityWrap.className = "arrival-city";
      const dot = document.createElement("i");
      const cityName = document.createElement("span");
      cityName.textContent = String(item.city);
      cityWrap.append(dot, cityName);

      const time = document.createElement("span");
      time.className = "arrival-time";
      time.textContent = formatNumber(item.time);

      row.append(order, cityWrap, time);
      list.appendChild(row);
    });

    dom.countDelivery.textContent = `${formatNumber(total)} ${plural(total, [
      "город",
      "города",
      "городов",
    ])}`;
  }

  function buildTimeline(solution) {
    const markersLayer = dom.trackMarkersDelivery;
    markersLayer.replaceChildren();
    state.delivery.markerData = [];

    const maxTime = solution.maxTime;
    dom.trackMaxDelivery.textContent = formatNumber(maxTime);

    if (maxTime <= 0) return;

    const total = solution.order.length;
    const limit = 140;
    const step = Math.max(1, Math.ceil(total / limit));
    const markers = [];

    solution.order.forEach((item, index) => {
      if (index % step !== 0 && index !== total - 1) return;
      markers.push(item);
    });

    markers.forEach((item) => {
      const marker = document.createElement("span");
      marker.className = "track-marker";
      marker.style.left = `${clamp((item.time / maxTime) * 100, 0, 100)}%`;
      markersLayer.appendChild(marker);
      state.delivery.markerData.push({ element: marker, time: item.time });
    });
  }

  function setDeliveryClock(value) {
    dom.clockDelivery.textContent = formatNumber(value);
  }

  function setDeliveryStatus(arrived, total, finished) {
    if (finished) {
      dom.statusDelivery.textContent = "все доставлены";
    } else {
      dom.statusDelivery.textContent = `доставлено ${formatNumber(arrived)} из ${formatNumber(total)}`;
    }
  }

  function resetDeliveryProgress() {
    dom.trackFillDelivery.style.width = "0%";
    setDeliveryClock(0);
    state.delivery.markerData.forEach(({ element }) => {
      element.classList.remove("is-passed");
    });
  }

  function finishDeliveryAnimation(solution) {
    state.delivery.raf = null;
    resetDeliveryProgress();
    dom.trackFillDelivery.style.width = "100%";
    setDeliveryClock(solution.maxTime);
    dom.arrivalsDelivery.querySelectorAll(".arrival").forEach((row) => {
      row.classList.remove("is-waiting");
    });
    solution.nodeElements.forEach((node, id) => {
      if (solution.arrivalIndex.has(id)) node.classList.add("is-arrived");
    });
    state.delivery.markerData.forEach(({ element }) => {
      element.classList.add("is-passed");
    });
    setDeliveryStatus(solution.order.length, solution.order.length, true);
  }

  function startDeliveryAnimation(solution) {
    if (state.delivery.raf) {
      cancelAnimationFrame(state.delivery.raf);
      state.delivery.raf = null;
    }

    state.delivery.runId += 1;
    const runId = state.delivery.runId;
    const rows = [...dom.arrivalsDelivery.querySelectorAll(".arrival")];
    rows.forEach((row) => row.classList.add("is-waiting"));
    solution.nodeElements.forEach((node, id) => {
      if (solution.arrivalIndex.has(id)) node.classList.remove("is-arrived");
    });
    resetDeliveryProgress();
    setDeliveryStatus(0, solution.order.length, false);

    const reduceMotion = prefersReducedMotion();
    if (reduceMotion || solution.maxTime <= 0 || solution.order.length === 0) {
      finishDeliveryAnimation(solution);
      return;
    }

    const duration = Math.min(5200, Math.max(2700, 1800 + solution.order.length * 42));
    const startTime = performance.now();
    let arrivalPointer = 0;
    let markerPointer = 0;

    const frame = (now) => {
      if (runId !== state.delivery.runId) return;

      const progress = clamp((now - startTime) / duration, 0, 1);
      const currentTime = solution.maxTime * progress;

      dom.trackFillDelivery.style.width = `${progress * 100}%`;
      setDeliveryClock(Math.floor(currentTime + 0.0001));

      while (
        arrivalPointer < solution.order.length &&
        solution.order[arrivalPointer].time <= currentTime + 0.0001
      ) {
        const item = solution.order[arrivalPointer];
        const row = rows[arrivalPointer];
        if (row) row.classList.remove("is-waiting");
        const node = solution.nodeElements.get(item.city);
        if (node) node.classList.add("is-arrived");
        arrivalPointer += 1;
        setDeliveryStatus(arrivalPointer, solution.order.length, false);
      }

      while (
        markerPointer < state.delivery.markerData.length &&
        state.delivery.markerData[markerPointer].time <= currentTime + 0.0001
      ) {
        state.delivery.markerData[markerPointer].element.classList.add("is-passed");
        markerPointer += 1;
      }

      if (progress < 1) {
        state.delivery.raf = requestAnimationFrame(frame);
      } else {
        finishDeliveryAnimation(solution);
      }
    };

    state.delivery.raf = requestAnimationFrame(frame);
  }

  function showDeliveryError(message) {
    dom.errorDelivery.textContent = message;
    dom.errorDelivery.hidden = false;
    dom.inputDelivery.classList.add("has-error");
    dom.inputDelivery.setAttribute("aria-invalid", "true");
  }

  function clearDeliveryError() {
    dom.errorDelivery.hidden = true;
    dom.errorDelivery.textContent = "";
    dom.inputDelivery.classList.remove("has-error");
    dom.inputDelivery.removeAttribute("aria-invalid");
  }

  function solveDelivery({ animate = true } = {}) {
    clearDeliveryError();
    let parsed;
    try {
      parsed = parseDelivery(dom.inputDelivery.value);
    } catch (error) {
      if (error instanceof InputError) showDeliveryError(error.message);
      else showDeliveryError("Не удалось разобрать входные данные.");
      return false;
    }

    let solution;
    try {
      solution = computeDeliverySolution(parsed);
    } catch (error) {
      if (error instanceof InputError) showDeliveryError(error.message);
      else showDeliveryError("Не удалось построить маршруты.");
      return false;
    }

    state.delivery.solution = solution;
    updateDeliveryMeta(parsed);
    buildArrivalList(solution);
    buildTimeline(solution);
    renderDelivery(solution);

    if (animate) {
      startDeliveryAnimation(solution);
    } else {
      finishDeliveryAnimation(solution);
    }

    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Интерфейс задачи 2                                                  */
  /* ------------------------------------------------------------------ */

  function updateInfraMeta(parsed) {
    dom.infraMeta.textContent = [
      `${formatNumber(parsed.n)} ${plural(parsed.n, ["площадка", "площадки", "площадок"])}`,
      `${formatNumber(parsed.m)} ${plural(parsed.m, ["дорога", "дороги", "дорог"])}`,
    ].join(" · ");
  }

  function showInfraError(message) {
    dom.errorInfra.textContent = message;
    dom.errorInfra.hidden = false;
    dom.inputInfra.classList.add("has-error");
    dom.inputInfra.setAttribute("aria-invalid", "true");
  }

  function clearInfraError() {
    dom.errorInfra.hidden = true;
    dom.errorInfra.textContent = "";
    dom.inputInfra.classList.remove("has-error");
    dom.inputInfra.removeAttribute("aria-invalid");
  }

  function resetInfraNote() {
    const solution = state.infra.solution;
    if (!solution) {
      dom.infraNoteText.textContent = "Лучшая площадка не найдена";
      return;
    }
    const ecc = solution.eccentricity[solution.best];
    dom.infraNoteText.textContent = Number.isFinite(ecc)
      ? `Лучшая площадка — ${solution.best} · радиус ${formatNumber(ecc)}`
      : "Граф несвязный: не все площадки достижимы";
  }

  function solveInfra() {
    clearInfraError();
    let parsed;
    try {
      parsed = parseInfra(dom.inputInfra.value);
    } catch (error) {
      if (error instanceof InputError) showInfraError(error.message);
      else showInfraError("Не удалось разобрать входные данные.");
      return false;
    }

    let solution;
    try {
      solution = computeInfraSolution(parsed);
    } catch (error) {
      showInfraError("Не удалось вычислить расстояния.");
      return false;
    }

    state.infra.solution = solution;
    updateInfraMeta(parsed);
    renderInfra(solution);

    dom.centerNumber.textContent = String(solution.best);
    dom.centerEcc.textContent = formatNumber(solution.eccentricity[solution.best]);
    dom.countInfra.textContent = `из ${formatNumber(parsed.n)} ${plural(parsed.n, [
      "площадки",
      "площадок",
      "площадок",
    ])}`;

    dom.infraWarning.hidden = !solution.disconnected;
    if (solution.disconnected) {
      dom.infraWarning.textContent =
        "Граф несвязный: не все площадки достижимы. Выбрана площадка с наименьшим номером.";
    }

    resetInfraNote();

    if (!prefersReducedMotion()) {
      dom.centerNumber.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 460, easing: "cubic-bezier(.2,.7,.2,1)" }
      );
    }

    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Переключение режимов                                                */
  /* ------------------------------------------------------------------ */

  function setMode(mode, { updateHash = true } = {}) {
    if (mode !== "delivery" && mode !== "infra") return;
    state.mode = mode;

    document.querySelectorAll(".task-view").forEach((view) => {
      view.hidden = view.dataset.view !== mode;
    });

    document.querySelectorAll(".switch-btn").forEach((button) => {
      const selected = button.dataset.mode === mode;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });

    document.title =
      mode === "delivery" ? "ГРАФ — доставка вариантов" : "ГРАФ — школа в центре";

    if (updateHash) {
      const hash = mode === "delivery" ? "#ege" : "#infra";
      if (window.location.hash !== hash) {
        history.replaceState(null, "", hash);
      }
    }

    hideTooltip("delivery");
    hideTooltip("infra");
    requestAnimationFrame(() => {
      if (mode === "delivery" && state.delivery.solution) {
        fitGraphViewBox("delivery", state.delivery.solution);
      } else if (mode === "infra" && state.infra.solution) {
        fitGraphViewBox("infra", state.infra.solution);
      }
    });
  }

  function modeFromHash() {
    const hash = window.location.hash.toLowerCase();
    return hash === "#infra" || hash === "#school" ? "infra" : "delivery";
  }

  /* ------------------------------------------------------------------ */
  /* События                                                             */
  /* ------------------------------------------------------------------ */

  function attachGraphEvents(task) {
    const svg = task === "delivery" ? dom.graphDelivery : dom.graphInfra;
    const wrap = task === "delivery" ? dom.canvasDelivery : dom.canvasInfra;
    let activeNode = null;

    const leave = () => {
      activeNode = null;
      hideTooltip(task);
      clearRoute(task);
      if (task === "infra") resetInfraNote();
    };

    svg.addEventListener("pointermove", (event) => {
      const target = event.target.closest(".node");
      if (!target) {
        if (activeNode !== null) leave();
        return;
      }

      const node = Number(target.dataset.node);
      if (!Number.isFinite(node)) return;

      if (activeNode !== node) {
        activeNode = node;
        const solution = task === "delivery" ? state.delivery.solution : state.infra.solution;
        if (!solution) return;
        setNodeFocus(svg, node);

        if (task === "delivery") {
          const layer = svg.querySelector(".route-layer");
          if (layer) layer.replaceChildren();
          if (solution.arrivalIndex.has(node)) showRoute(node);
        } else {
          const ecc = solution.eccentricity[node];
          dom.infraNoteText.textContent = Number.isFinite(ecc)
            ? `Площадка ${node} · максимальное расстояние ${formatNumber(ecc)}`
            : `Площадка ${node} · нет пути до всех площадок`;
        }
      }

      showTooltip(task, node, event);
    });

    svg.addEventListener("pointerleave", leave);
    wrap.addEventListener("pointerleave", leave);
  }

  function attachResultEvents() {
    const list = dom.arrivalsDelivery;

    const rowFromEvent = (event) => {
      const target = event.target.closest(".arrival");
      if (!target || !list.contains(target)) return null;
      return target;
    };

    list.addEventListener("pointerover", (event) => {
      const row = rowFromEvent(event);
      if (!row) return;
      showRoute(Number(row.dataset.city));
    });

    list.addEventListener("pointerout", (event) => {
      const row = rowFromEvent(event);
      if (!row) return;
      if (event.relatedTarget && row.contains(event.relatedTarget)) return;
      clearRoute("delivery");
    });

    list.addEventListener("focusin", (event) => {
      const row = rowFromEvent(event);
      if (row) showRoute(Number(row.dataset.city));
    });

    list.addEventListener("focusout", (event) => {
      const row = rowFromEvent(event);
      if (row) clearRoute("delivery");
    });
  }

  function attachEvents() {
    document.querySelectorAll(".switch-btn").forEach((button) => {
      button.addEventListener("click", () => setMode(button.dataset.mode));
    });

    const switcher = document.querySelector(".switcher");
    switcher.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const next = state.mode === "delivery" ? "infra" : "delivery";
      setMode(next);
      document.querySelector(`.switch-btn[data-mode="${next}"]`)?.focus();
    });

    dom.solveDelivery.addEventListener("click", () => solveDelivery());
    dom.solveInfra.addEventListener("click", () => solveInfra());

    dom.sampleDelivery.addEventListener("click", () => {
      dom.inputDelivery.value = SAMPLES.delivery;
      solveDelivery();
      dom.inputDelivery.focus();
    });

    dom.sampleInfra.addEventListener("click", () => {
      dom.inputInfra.value = SAMPLES.infra;
      solveInfra();
      dom.inputInfra.focus();
    });

    dom.replayDelivery.addEventListener("click", () => {
      if (state.delivery.solution) startDeliveryAnimation(state.delivery.solution);
    });

    dom.inputDelivery.addEventListener("input", clearDeliveryError);
    dom.inputInfra.addEventListener("input", clearInfraError);

    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        if (state.mode === "delivery") solveDelivery();
        else solveInfra();
      }
    });

    window.addEventListener("hashchange", () => setMode(modeFromHash(), { updateHash: false }));

    let resizeFrame = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        if (state.mode === "delivery" && state.delivery.solution) {
          fitGraphViewBox("delivery", state.delivery.solution);
        } else if (state.mode === "infra" && state.infra.solution) {
          fitGraphViewBox("infra", state.infra.solution);
        }
      });
    });

    attachGraphEvents("delivery");
    attachGraphEvents("infra");
    attachResultEvents();
  }

  /* ------------------------------------------------------------------ */
  /* Инициализация                                                       */
  /* ------------------------------------------------------------------ */

  function cacheDom() {
    dom.inputDelivery = document.getElementById("input-delivery");
    dom.inputInfra = document.getElementById("input-infra");
    dom.solveDelivery = document.getElementById("solve-delivery");
    dom.solveInfra = document.getElementById("solve-infra");
    dom.sampleDelivery = document.getElementById("sample-delivery");
    dom.sampleInfra = document.getElementById("sample-infra");

    dom.errorDelivery = document.getElementById("error-delivery");
    dom.errorInfra = document.getElementById("error-infra");
    dom.deliveryMeta = document.getElementById("delivery-meta");
    dom.infraMeta = document.getElementById("infra-meta");

    dom.graphDelivery = document.getElementById("graph-delivery");
    dom.graphInfra = document.getElementById("graph-infra");
    dom.canvasDelivery = document.getElementById("canvas-delivery");
    dom.canvasInfra = document.getElementById("canvas-infra");
    dom.tipDelivery = document.getElementById("tip-delivery");
    dom.tipInfra = document.getElementById("tip-infra");

    dom.arrivalsDelivery = document.getElementById("arrivals-delivery");
    dom.countDelivery = document.getElementById("count-delivery");
    dom.clockDelivery = document.getElementById("clock-delivery");
    dom.statusDelivery = document.getElementById("status-delivery");
    dom.replayDelivery = document.getElementById("replay-delivery");
    dom.trackFillDelivery = document.getElementById("track-fill-delivery");
    dom.trackMarkersDelivery = document.getElementById("track-markers-delivery");
    dom.trackMaxDelivery = document.getElementById("track-max-delivery");

    dom.centerNumber = document.getElementById("center-number");
    dom.centerEcc = document.getElementById("center-ecc");
    dom.countInfra = document.getElementById("count-infra");
    dom.infraWarning = document.getElementById("infra-warning");
    dom.infraNoteText = document.getElementById("infra-note-text");
  }

  function init() {
    cacheDom();

    dom.inputDelivery.value = SAMPLES.delivery;
    dom.inputInfra.value = SAMPLES.infra;

    attachEvents();
    solveDelivery({ animate: true });
    solveInfra();
    setMode(modeFromHash(), { updateHash: false });
  }

  init();
})();
