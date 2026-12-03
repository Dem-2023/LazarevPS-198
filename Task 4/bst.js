(function (global) {
  'use strict';

  var MAX_VALUES = 120;

  function fail(message) {
    return { ok: false, message: message };
  }

  function shorten(value) {
    if (value.length <= 24) return value;
    return value.slice(0, 21) + '…';
  }

  /**
   * Parses a sequence of integers terminated by zero.
   * Zero is the terminator and is not included in the tree.
   */
  function parseSequence(input) {
    if (typeof input !== 'string') {
      return fail('Введите последовательность чисел.');
    }

    var normalized = input.replace(/[;,\u00a0]+/g, ' ').trim();
    if (!normalized) {
      return fail('Введите последовательность чисел.');
    }

    var tokens = normalized.split(/\s+/);
    var values = [];
    var foundZero = false;

    for (var i = 0; i < tokens.length; i += 1) {
      var token = tokens[i];

      if (!/^[+-]?\d+$/.test(token)) {
        return fail('«' + shorten(token) + '» — не целое число. Разделяйте числа пробелами.');
      }

      var value = Number(token);
      if (!Number.isSafeInteger(value)) {
        return fail('Число ' + shorten(token) + ' выходит за допустимый диапазон.');
      }

      if (value === 0) {
        foundZero = true;
        break;
      }

      if (values.length >= MAX_VALUES) {
        return fail('Слишком длинная последовательность: до ' + MAX_VALUES + ' чисел.');
      }

      values.push(value);
    }

    if (!foundZero) {
      return fail('Поставьте 0 в конце последовательности — он завершает ввод.');
    }

    return { ok: true, values: values };
  }

  function buildTree(values) {
    var root = null;

    for (var i = 0; i < values.length; i += 1) {
      var node = { value: values[i], left: null, right: null };

      if (root === null) {
        root = node;
        continue;
      }

      var current = root;
      while (true) {
        if (node.value < current.value) {
          if (current.left === null) {
            current.left = node;
            break;
          }
          current = current.left;
        } else {
          if (current.right === null) {
            current.right = node;
            break;
          }
          current = current.right;
        }
      }
    }

    return root;
  }

  function oneChildValues(root) {
    var values = [];
    var stack = [];
    var current = root;

    // In-order traversal visits BST values in ascending order.
    while (current !== null || stack.length > 0) {
      while (current !== null) {
        stack.push(current);
        current = current.left;
      }

      current = stack.pop();

      if ((current.left === null) !== (current.right === null)) {
        values.push(current.value);
      }

      current = current.right;
    }

    return values;
  }

  function checkBalance(root) {
    var firstUnbalanced = null;
    var nodeCount = 0;

    function height(node) {
      if (node === null) return -1;

      nodeCount += 1;
      var leftHeight = height(node.left);
      var rightHeight = height(node.right);

      if (Math.abs(leftHeight - rightHeight) > 1 && firstUnbalanced === null) {
        firstUnbalanced = node.value;
      }

      return Math.max(leftHeight, rightHeight) + 1;
    }

    var treeHeight = height(root);

    return {
      balanced: firstUnbalanced === null,
      firstUnbalanced: firstUnbalanced,
      height: treeHeight,
      nodeCount: nodeCount
    };
  }

  function analyze(root) {
    var balance = checkBalance(root);

    return {
      oneChildValues: oneChildValues(root),
      balanced: balance.balanced,
      firstUnbalanced: balance.firstUnbalanced,
      height: balance.height,
      nodeCount: balance.nodeCount
    };
  }

  global.BST = Object.freeze({
    parseSequence: parseSequence,
    buildTree: buildTree,
    oneChildValues: oneChildValues,
    checkBalance: checkBalance,
    analyze: analyze
  });
})(window);
