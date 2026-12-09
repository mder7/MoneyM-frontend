import { readFile, writeFile } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('manifest.json', dist), 'utf8'))
const base = manifest.scope
if (base !== '/MoneyM-frontend/') throw new Error('Для deploy нужна сборка build:pages')

// Возвращаем посетителя с прямой ссылки на 200 OK index.html.
// main.tsx восстановит путь до запуска BrowserRouter, включая query и hash.
await writeFile(new URL('404.html', dist), `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8">
    <title>MoneyM — переход к странице</title>
    <script>
      const base = ${JSON.stringify(base)};
      const route = location.pathname + location.search + location.hash;
      location.replace(base + '?__pages_route=' + encodeURIComponent(route));
    </script>
  </head>
  <body><a href="${base}">Открыть MoneyM</a></body>
</html>
`)
await writeFile(new URL('.nojekyll', dist), '')
