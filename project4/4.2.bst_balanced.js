const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const nodes = [];

function insert(root, value) {
  const newNode = { value, left: null, right: null, height: 1 };
  nodes.push(newNode);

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

function isBalanced() {
  for (let i = nodes.length - 1; i >= 0; i--) {
    const node = nodes[i];
    const leftHeight = node.left === null ? 0 : node.left.height;
    const rightHeight = node.right === null ? 0 : node.right.height;

    if (Math.abs(leftHeight - rightHeight) > 1) {
      return false;
    }

    node.height = 1 + Math.max(leftHeight, rightHeight);
  }

  return true;
}

console.log('Задание 4.2. Сбалансированное ли дерево?');
rl.question('Введите числа через пробел (последнее — 0): ', (line) => {
  const values = line.trim().split(/\s+/).map(Number);
  let root = null;

  for (const value of values) {
    if (value === 0) {
      break;
    }

    root = insert(root, value);
  }

  console.log(isBalanced() ? 'YES' : 'NO');
  rl.close();
});
