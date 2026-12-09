// Режим выбирается командой сборки, а не доступностью сервера или адресом браузера.
export const IS_PAGES_BUILD = import.meta.env.MODE === 'pages'
