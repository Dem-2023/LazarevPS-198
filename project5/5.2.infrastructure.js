const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function choosePlace(n, roads) {
  const dist = Array.from({ length: n + 1 }, () =>
    new Array(n + 1).fill(Infinity)
  );

  for (let i = 1; i <= n; i++) {
    dist[i][i] = 0;
  }

  for (const [u, v, w] of roads) {
    if (w < dist[u][v]) {
      dist[u][v] = w;
      dist[v][u] = w;
    }
  }

  for (let k = 1; k <= n; k++) {
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= n; j++) {
        const throughK = dist[i][k] + dist[k][j];
        if (throughK < dist[i][j]) {
          dist[i][j] = throughK;
        }
      }
    }
  }

  let bestPlace = 1;
  let bestDistance = Infinity;

  for (let i = 1; i <= n; i++) {
    let maxDistance = 0;

    for (let j = 1; j <= n; j++) {
      if (dist[i][j] > maxDistance) {
        maxDistance = dist[i][j];
      }
    }

    if (maxDistance < bestDistance) {
      bestDistance = maxDistance;
      bestPlace = i;
    }
  }

  return bestPlace;
}
console.log('Задание 5.2. Развиваем инфраструктуру');
rl.question('Введите N и M через пробел: ', (params) => {
  const [n, m] = params.trim().split(/\s+/).map(Number);
  const roads = [];
  let roadIndex = 0;

  function readRoad() {
    if (roadIndex < m) {
      rl.question(`Введите дорогу ${roadIndex + 1} (u v w): `, (line) => {
        const [u, v, w] = line.trim().split(/\s+/).map(Number);

        roads.push([u, v, w]);
        roadIndex++;
        readRoad();
      });
    } else {
      console.log(choosePlace(n, roads));
      rl.close();
    }
  }

  readRoad();
});
