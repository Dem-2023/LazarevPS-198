// Сортировка слиянием (merge sort).
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function merge(arr, left, mid, right) {
  const n1 = mid - left + 1;
  const n2 = right - mid;

  const leftPart = new Array(n1);
  const rightPart = new Array(n2);

  for (let i = 0; i < n1; i++) {
    leftPart[i] = arr[left + i];
  }
  for (let j = 0; j < n2; j++) {
    rightPart[j] = arr[mid + 1 + j];
  }

  let i = 0;
  let j = 0;
  let k = left;

  while (i < n1 && j < n2) {
    if (leftPart[i] <= rightPart[j]) {
      arr[k] = leftPart[i];
      i++;
    } else {
      arr[k] = rightPart[j];
      j++;
    }
    k++;
  }

  while (i < n1) {
    arr[k] = leftPart[i];
    i++;
    k++;
  }

  while (j < n2) {
    arr[k] = rightPart[j];
    j++;
    k++;
  }
}

function mergeSort(arr, left = 0, right = arr.length - 1) {
  if (left < right) {
    const mid = left + Math.floor((right - left) / 2);

    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
  }

  return arr;
}

console.log(`Сортировка: merge sort`);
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
      mergeSort(numbers);
      console.log(`Отсортированный массив: [${numbers.join(', ')}]`);
      rl.close();
    }
  }

  readNumbers();
});
