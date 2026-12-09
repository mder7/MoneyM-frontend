import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { registerSW } from 'virtual:pwa-register'
import 'bootstrap/dist/css/bootstrap.min.css'
import './app/styles/index.css'
import { App } from './app/App'
import { store } from './app/store'
import { IS_PAGES_BUILD } from './shared/config/environment'
import { restorePagesRoute } from './shared/config/restorePagesRoute'

if (IS_PAGES_BUILD) restorePagesRoute()

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <App />
  </Provider>,
)

if (IS_PAGES_BUILD && 'serviceWorker' in navigator) {
  registerSW({
    onRegisterError(error: unknown) {
      console.error('Не удалось зарегистрировать Service Worker', error)
    },
  })
}
