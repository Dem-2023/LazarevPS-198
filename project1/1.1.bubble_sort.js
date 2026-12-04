const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function bubbleSort(arr) {
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;

    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }

    if (!swapped) {
      break;
    }
  }

  return arr;
}

console.log(`Сортировка: bubble sort`);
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
      bubbleSort(numbers);
      console.log(`Отсортированный массив: [${numbers.join(', ')}]`);
      rl.close();
    }
  }

  readNumbers();
});
