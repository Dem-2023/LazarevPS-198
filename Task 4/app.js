(function () {
  'use strict';

  var SAMPLE = '7 3 2 1 9 5 4 6 8 0';
  var HINT = '0 завершает ввод и не входит в дерево.';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var els = {
    form: document.getElementById('tree-form'),
    sequence: document.getElementById('sequence'),
    exampleButton: document.getElementById('example-button'),
    feedback: document.getElementById('feedback'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackText: document.getElementById('feedback-text'),
    treeSvg: document.getElementById('tree-svg'),
    treeEmpty: document.getElementById('tree-empty'),
    treeEmptyTitle: document.getElementById('tree-empty-title'),
    treeEmptyText: document.getElementById('tree-empty-text'),
    treeDesc: document.getElementById('tree-desc'),
    treeStats: document.getElementById('tree-stats'),
    oneChildList: document.getElementById('one-child-list'),
    oneChildCaption: document.getElementById('one-child-caption'),
    balanceVerdict: document.getElementById('balance-verdict'),
    balanceSummary: document.getElementById('balance-summary'),
    balanceCaption: document.getElementById('balance-caption')
  };

  function plural(count, one, few, many) {
    var mod10 = count % 10;
    var mod100 = count % 100;

    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function setFeedback(message, isError) {
    els.feedback.classList.toggle('feedback--error', isError);
    els.feedbackIcon.textContent = isError ? '!' : '0';
    els.feedbackText.textContent = message;
    els.sequence.setAttribute('aria-invalid', isError ? 'true' : 'false');
  }

  function resetFeedback() {
    setFeedback(HINT, false);
  }

  function createSvgElement(name) {
    return document.createElementNS(SVG_NS, name);
  }

  function showTreePlaceholder(title, text) {
    els.treeSvg.innerHTML = '';
    els.treeEmpty.hidden = false;
    els.treeEmptyTitle.textContent = title;
    els.treeEmptyText.textContent = text;
    els.treeStats.textContent = '—';
    els.treeDesc.textContent = 'Дерево не построено.';
  }

  function renderEmptyResults() {
    var empty = document.createElement('li');
    empty.className = 'empty-answer';
    empty.textContent = '—';
    els.oneChildList.innerHTML = '';
    els.oneChildList.appendChild(empty);
    els.oneChildList.setAttribute('aria-label', 'Нет данных');
    els.oneChildCaption.textContent = 'Введите корректную последовательность.';

    els.balanceVerdict.className = 'verdict verdict--idle';
    els.balanceVerdict.textContent = '—';
    els.balanceSummary.textContent = 'Нет данных';
    els.balanceCaption.textContent = 'Введите корректную последовательность.';
  }

  function renderInvalid(message) {
    setFeedback(message, true);
    showTreePlaceholder('Дерево не построено', 'Исправьте последовательность и попробуйте снова.');
    renderEmptyResults();
  }

  function renderTree(root, analysis) {
    var count = analysis.nodeCount;

    if (root === null) {
      showTreePlaceholder('Пустое дерево', 'В последовательности есть только завершающий ноль.');
      els.treeStats.textContent = '0 вершин';
      els.treeDesc.textContent = 'Двоичное дерево поиска пусто.';
      return;
    }

    els.treeEmpty.hidden = true;

    var nodes = [];
    var column = 0;
    var maxDepth = 0;

    function walk(node, depth) {
      if (node === null) return;

      walk(node.left, depth + 1);

      node.layoutColumn = column;
      node.layoutDepth = depth;
      column += 1;
      maxDepth = Math.max(maxDepth, depth);
      nodes.push(node);
      walk(node.right, depth + 1);
    }

    walk(root, 0);

    var compactTree = window.matchMedia('(max-width: 620px)').matches;
    var gapX = compactTree ? 46 : 58;
    var gapY = compactTree ? 64 : 72;
    var padX = compactTree ? 38 : 48;
    var padY = compactTree ? 38 : 44;
    var radius = 20;
    var span = (column - 1) * gapX;
    var width = Math.max(compactTree ? 360 : 440, span + padX * 2);
    var height = Math.max(compactTree ? 220 : 238, maxDepth * gapY + padY * 2);
    var offsetX = (width - span) / 2;
    var offsetY = (height - maxDepth * gapY) / 2;
    var positions = new WeakMap();

    els.treeSvg.innerHTML = '';
    els.treeSvg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    els.treeSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    nodes.forEach(function (node) {
      positions.set(node, {
        x: offsetX + node.layoutColumn * gapX,
        y: offsetY + node.layoutDepth * gapY
      });
    });

    function round(value) {
      return Math.round(value * 10) / 10;
    }

    var edgeIndex = 0;

    nodes.forEach(function (node) {
      [node.left, node.right].forEach(function (child) {
        if (child === null) return;

        var from = positions.get(node);
        var to = positions.get(child);
        var midY = round(from.y + (to.y - from.y) / 2);
        var path = createSvgElement('path');

        path.setAttribute(
          'd',
          'M ' + round(from.x) + ' ' + round(from.y) +
          ' C ' + round(from.x) + ' ' + midY +
          ', ' + round(to.x) + ' ' + midY +
          ', ' + round(to.x) + ' ' + round(to.y)
        );
        path.setAttribute('class', 'tree-edge');
        path.setAttribute('pathLength', '1');
        path.style.setProperty('--edge-delay', Math.min(edgeIndex * 32, 420) + 'ms');
        els.treeSvg.appendChild(path);
        edgeIndex += 1;
      });
    });

    nodes.forEach(function (node) {
      var point = positions.get(node);
      var isSingle = (node.left === null) !== (node.right === null);
      var group = createSvgElement('g');
      var title = createSvgElement('title');
      var disc = createSvgElement('circle');
      var label = createSvgElement('text');
      var text = String(node.value);
      var fontSize = text.length <= 2 ? 14 : Math.max(8.5, 14 - (text.length - 2) * 1.4);

      group.setAttribute('class', 'tree-node' + (isSingle ? ' tree-node--single' : ''));
      group.setAttribute('transform', 'translate(' + round(point.x) + ' ' + round(point.y) + ')');
      group.style.setProperty(
        '--node-delay',
        Math.min(node.layoutDepth * 70 + node.layoutColumn * 12, 580) + 'ms'
      );

      title.textContent = 'Вершина ' + text + (isSingle ? ': один ребёнок' : '');

      disc.setAttribute('r', String(radius));
      disc.setAttribute('class', 'tree-node__disc');

      label.setAttribute('class', 'tree-node__label');
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('dominant-baseline', 'central');
      label.setAttribute('y', '0.5');
      label.setAttribute('font-size', String(fontSize));
      label.textContent = text;

      group.appendChild(title);
      group.appendChild(disc);
      group.appendChild(label);
      els.treeSvg.appendChild(group);
    });

    var nodeWord = plural(count, 'вершина', 'вершины', 'вершин');
    els.treeStats.textContent = count + ' ' + nodeWord + ' · глубина ' + analysis.height;

    var description = 'Двоичное дерево поиска из ' + count + ' ' + nodeWord + '.';
    if (analysis.oneChildValues.length > 0) {
      description += ' Одного ребёнка имеют вершины: ' + analysis.oneChildValues.join(', ') + '.';
    } else {
      description += ' Нет вершин с одним ребёнком.';
    }
    els.treeDesc.textContent = description;
  }

  function renderOneChild(values) {
    els.oneChildList.innerHTML = '';

    if (values.length === 0) {
      var empty = document.createElement('li');
      empty.className = 'empty-answer';
      empty.textContent = '—';
      els.oneChildList.appendChild(empty);
      els.oneChildList.setAttribute('aria-label', 'Таких вершин нет');
      els.oneChildCaption.textContent = 'Таких вершин нет.';
      return;
    }

    values.forEach(function (value, index) {
      var chip = document.createElement('li');
      chip.className = 'value-chip';
      chip.textContent = String(value);
      chip.style.setProperty('--chip-delay', index * 45 + 'ms');
      els.oneChildList.appendChild(chip);
    });

    els.oneChildList.setAttribute(
      'aria-label',
      'Вершины с одним ребёнком по возрастанию: ' + values.join(', ')
    );

    var noun = plural(values.length, 'вершина', 'вершины', 'вершин');
    var verb = values.length === 1 ? 'Найдена' : 'Найдено';
    els.oneChildCaption.textContent = verb + ' ' + values.length + ' ' + noun + ' · по возрастанию';
  }

  function renderBalance(analysis) {
    if (analysis.nodeCount === 0) {
      els.balanceVerdict.className = 'verdict verdict--yes';
      els.balanceVerdict.textContent = 'YES';
      els.balanceSummary.textContent = 'Дерево сбалансировано';
      els.balanceCaption.textContent = 'Пустое дерево сбалансировано по определению.';
      return;
    }

    if (analysis.balanced) {
      els.balanceVerdict.className = 'verdict verdict--yes';
      els.balanceVerdict.textContent = 'YES';
      els.balanceSummary.textContent = 'Дерево сбалансировано';
    } else {
      els.balanceVerdict.className = 'verdict verdict--no';
      els.balanceVerdict.textContent = 'NO';
      els.balanceSummary.textContent = 'Дерево не сбалансировано';
    }

    var noun = plural(analysis.nodeCount, 'вершина', 'вершины', 'вершин');

    if (analysis.balanced) {
      els.balanceCaption.textContent =
        'Проверено ' + analysis.nodeCount + ' ' + noun +
        ' · разница высот не больше 1.';
    } else {
      els.balanceCaption.textContent =
        'Нарушение в вершине ' + analysis.firstUnbalanced +
        ' · разница высот больше 1.';
    }
  }

  function build() {
    var parsed = BST.parseSequence(els.sequence.value);

    if (!parsed.ok) {
      renderInvalid(parsed.message);
      return;
    }

    resetFeedback();

    var root = BST.buildTree(parsed.values);
    var analysis = BST.analyze(root);

    renderTree(root, analysis);
    renderOneChild(analysis.oneChildValues);
    renderBalance(analysis);
  }

  els.form.addEventListener('submit', function (event) {
    event.preventDefault();
    build();
  });

  els.exampleButton.addEventListener('click', function () {
    els.sequence.value = SAMPLE;
    resetFeedback();
    build();
    els.sequence.focus();
    els.sequence.setSelectionRange(els.sequence.value.length, els.sequence.value.length);
  });

  els.sequence.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (typeof els.form.requestSubmit === 'function') {
        els.form.requestSubmit();
      } else {
        build();
      }
    }
  });

  els.sequence.addEventListener('input', function () {
    if (els.feedback.classList.contains('feedback--error')) {
      resetFeedback();
    }
  });

  build();
})();
