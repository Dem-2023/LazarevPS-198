const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function dijkstra(graph, start, n) {
  const dist = new Array(n + 1).fill(Infinity);
  const used = new Array(n + 1).fill(false);
  dist[start] = 0;

  for (let step = 0; step < n; step++) {
    let vertex = -1;

    for (let i = 1; i <= n; i++) {
      if (!used[i] && (vertex === -1 || dist[i] < dist[vertex])) {
        vertex = i;
      }
    }

    if (vertex === -1 || dist[vertex] === Infinity) {
      break;
    }

    used[vertex] = true;

    for (const [to, time] of graph[vertex]) {
      if (dist[vertex] + time < dist[to]) {
        dist[to] = dist[vertex] + time;
      }
    }
  }

  return dist;
}

console.log('Задание 5.1. ЕГЭ');
rl.question('Введите N, M, K и C через пробел: ', (params) => {
  const [n, m, k, capital] = params.trim().split(/\s+/).map(Number);

  rl.question(`Введите номера ${k} городов через пробел: `, (cityLine) => {
    const cities = cityLine.trim().split(/\s+/).map(Number).slice(0, k);
    const graph = Array.from({ length: n + 1 }, () => []);
    let roadIndex = 0;

    function readRoad() {
      if (roadIndex < m) {
        rl.question(`Введите дорогу ${roadIndex + 1} (u v t): `, (roadLine) => {
          const [u, v, time] = roadLine.trim().split(/\s+/).map(Number);

          graph[u].push([v, time]);
          graph[v].push([u, time]);

          roadIndex++;
          readRoad();
        });
      } else {
        const dist = dijkstra(graph, capital, n);
        const answer = cities.map((city) => ({ city, time: dist[city] }));
        answer.sort((a, b) => a.time - b.time || a.city - b.city);

        for (const item of answer) {
          console.log(`${item.city} ${item.time}`);
        }

        rl.close();
      }
    }

    readRoad();
  });
});
