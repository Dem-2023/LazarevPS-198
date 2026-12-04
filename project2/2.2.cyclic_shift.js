const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prefixFunction(pattern) {
  const pi = new Array(pattern.length).fill(0);

  for (let i = 1; i < pattern.length; i++) {
    let j = pi[i - 1];

    while (j > 0 && pattern[i] !== pattern[j]) {
      j = pi[j - 1];
    }

    if (pattern[i] === pattern[j]) {
      j++;
    }

    pi[i] = j;
  }

  return pi;
}

function findAll(text, pattern) {
  const result = [];

  if (pattern.length === 0) {
    return result;
  }

  const pi = prefixFunction(pattern);
  let j = 0;

  for (let i = 0; i < text.length; i++) {
    while (j > 0 && text[i] !== pattern[j]) {
      j = pi[j - 1];
    }

    if (text[i] === pattern[j]) {
      j++;
    }

    if (j === pattern.length) {
      result.push(i - pattern.length + 1);
      j = pi[j - 1];
    }
  }

  return result;
}

console.log('Задание 2.2. Циклический сдвиг');

rl.question('Введите строку S (исходная строка): ', (s) => {
  rl.question('Введите строку T (предполагаемый сдвиг): ', (t) => {
    s = s.trim();
    t = t.trim();
    const n = s.length;

    if (n !== t.length) {
      console.error('Строки должны быть одинаковой длины.');
      console.log(-1);
      rl.close();
      return;
    }

    // T — сдвиг S, если T встречается в S + S.
    const occurrences = findAll(s + s, t);
    let answer = -1;

    for (const index of occurrences) {
      if (index < n) {
        const shift = (n - index) % n;
        if (answer === -1 || shift < answer) {
          answer = shift;
        }
      }
    }

    console.log(answer);
    rl.close();
  });
});
