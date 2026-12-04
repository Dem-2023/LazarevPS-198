const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function insert(root, value) {
  const newNode = { value, left: null, right: null };

  if (root === null) {
    return newNode;
  }

  let current = root;

  while (true) {
    if (value < current.value) {
      if (current.left === null) {
        current.left = newNode;
        return root;
      }
      current = current.left;
    } else {
      if (current.right === null) {
        current.right = newNode;
        return root;
      }
      current = current.right;
    }
  }
}

function collectBranches(root) {
  const result = [];
  const stack = [];
  let current = root;

  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      current = current.left;
    }

    current = stack.pop();

    const hasLeft = current.left !== null;
    const hasRight = current.right !== null;

    if (hasLeft !== hasRight) {
      result.push(current.value);
    }

    current = current.right;
  }

  return result;
}

console.log('Задание 4.1. Вывести ветки двоичного дерева');
rl.question('Введите числа через пробел (последнее — 0): ', (line) => {
  const values = line.trim().split(/\s+/).map(Number);
  let root = null;

  for (const value of values) {
    if (value === 0) {
      break;
    }

    root = insert(root, value);
  }

  const branches = collectBranches(root);

  for (const branch of branches) {
    console.log(branch);
  }

  rl.close();
});
