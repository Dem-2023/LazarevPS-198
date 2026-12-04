// Быстрая сортировка (quick sort), итеративная версия со стеком.
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function partition(arr, low, high) {
  const pivot = arr[high];
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}

function quickSort(arr) {
  if (arr.length < 2) {
    return arr;
  }

  const stack = [[0, arr.length - 1]];

  while (stack.length > 0) {
    const [low, high] = stack.pop();

    if (low >= high) {
      continue;
    }

    const pivotIndex = partition(arr, low, high);

    if (pivotIndex - 1 > low) {
      stack.push([low, pivotIndex - 1]);
    }
    if (pivotIndex + 1 < high) {
      stack.push([pivotIndex + 1, high]);
    }
  }

  return arr;
}

console.log(`Сортировка: quick sort`);
rl.question('Введите количество элементов массива: ', (answer) => {
  const count = Number(answer);
  const numbers = [];

  function readNumbers() {
    if (numbers.length < count) {
      rl.question(`Введите элемент ${numbers.length + 1}: `, (value) => {
        numbers.push(Number(value));
        readNumbers();
      });
    } else {
      console.log(`Исходный массив: [${numbers.join(', ')}]`);
      quickSort(numbers);
      console.log(`Отсортированный массив: [${numbers.join(', ')}]`);
      rl.close();
    }
  }

  readNumbers();
});
