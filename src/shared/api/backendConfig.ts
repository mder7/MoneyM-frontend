import type { AxiosRequestConfig } from 'axios'
import { IS_PAGES_BUILD } from '../config/environment'

export const backendConfig: AxiosRequestConfig = {
  baseURL: '/api',
  withCredentials: true,
  // В демонстрационной сборке даже случайный вызов API не уходит в сеть.
  ...(IS_PAGES_BUILD ? {
    adapter: () => Promise.reject(new Error('Изменения доступны в версии с подключением к серверу')),
  } : {}),
}
