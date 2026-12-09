// GitHub Pages возвращает 404.html для прямого входа на маршрут BrowserRouter.
// 404.html передаёт адрес через query, а здесь восстанавливается исходный URL.
export const restorePagesRoute = () => {
  const url = new URL(window.location.href)
  const route = url.searchParams.get('__pages_route')
  if (!route?.startsWith(import.meta.env.BASE_URL) || url.pathname !== import.meta.env.BASE_URL) return

  const restored = new URL(route, url.origin)
  if (restored.origin === url.origin && restored.pathname.startsWith(import.meta.env.BASE_URL)) {
    window.history.replaceState(null, '', `${restored.pathname}${restored.search}${restored.hash}`)
  }
}
