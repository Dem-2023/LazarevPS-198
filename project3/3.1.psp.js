const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log('Задание 3.1. Получение ПСП');
rl.question('Введите строку из круглых скобок: ', (s) => {
  s = s.trim();

  let balance = 0;
  let removed = 0;

  for (const bracket of s) {
    if (bracket === '(') {
      balance++;
    } else if (bracket === ')') {
      if (balance > 0) {
        balance--;
      } else {
        removed++;
      }
    }
  }

  removed += balance;

  console.log(removed);
  rl.close();
});
