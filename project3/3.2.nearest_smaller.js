const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function nearestSmaller(arr) {
  const result = new Array(arr.length).fill(-1);
  const stack = [];

  for (let i = arr.length - 1; i >= 0; i--) {
    while (stack.length > 0 && arr[stack[stack.length - 1]] >= arr[i]) {
      stack.pop();
    }

    if (stack.length > 0) {
      result[i] = stack[stack.length - 1];
    }

    stack.push(i);
  }

  return result;
}
console.log('Задание 3.2. Ближайший меньший');
rl.question('Введите количество элементов: ', (answer) => {
  const count = Number(answer);
  const numbers = [];

  function readNumbers() {
    if (numbers.length < count) {
      rl.question(`Введите элемент ${numbers.length + 1}: `, (value) => {
        numbers.push(Number(value));
        readNumbers();
      });
    } else {
      const result = nearestSmaller(numbers);
      console.log(result.join(' '));
      rl.close();
    }
  }

  readNumbers();
});
