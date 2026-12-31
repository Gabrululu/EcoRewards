import { describe, expect, it } from 'vitest'
import { langOf, translatePath } from './i18n'

describe('idioma', () => {
  it('sale del prefijo de la URL', () => {
    expect(['/', '/canjear', '/energia', '/en', '/en/', '/en/redeem'].map(langOf)).toEqual(['es', 'es', 'es', 'en', 'en', 'en'])
  })
  it('lleva a la misma página en el otro idioma', () => {
    expect(translatePath('/canjear', 'es')).toBe('/en/redeem')
    expect(translatePath('/my-recycling', 'en')).toBe('/mi-reciclaje')
    expect(translatePath('/', 'es')).toBe('/en/')
    expect(translatePath('/', 'en')).toBe('/')
    expect(translatePath('/no-existe', 'es')).toBe('/en/')
  })
})
