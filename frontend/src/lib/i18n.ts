export type Lang = 'es' | 'en'

/** El idioma sale de la URL (/en/...) y no cambia sin recargar, así que los textos pueden ser constantes. */
export const langOf = (pathname: string): Lang => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'es')
export const lang = langOf(typeof location === 'undefined' ? '/' : location.pathname)
export const base = lang === 'en' ? '/en' : ''

/** Los dos idiomas van juntos: así no puede faltar una traducción. */
export const t = <T>(es: T, en: T): T => (lang === 'en' ? en : es)

const ROUTES = {
  home: { es: '/', en: '/' },
  rewards: { es: '/canjear', en: '/redeem' },
  history: { es: '/mi-reciclaje', en: '/my-recycling' },
  bodegas: { es: '/bodegas', en: '/bodegas' },
}
export const paths = {
  rewards: ROUTES.rewards[lang],
  history: ROUTES.history[lang],
  bodegas: ROUTES.bodegas[lang],
}

/** URL de la misma página en el otro idioma. `path` no incluye el prefijo /en. */
export function translatePath(path: string, from: Lang): string {
  const to: Lang = from === 'en' ? 'es' : 'en'
  const route = Object.values(ROUTES).find((r) => r[from] === path) ?? ROUTES.home
  return to === 'en' ? `/en${route.en}` : route.es
}
