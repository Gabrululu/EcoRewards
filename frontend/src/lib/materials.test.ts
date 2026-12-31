import { parseEther } from 'viem'
import { describe, expect, it } from 'vitest'
import { MATERIALS, parseKg, quoteEco } from './materials'

describe('parseKg', () => {
  it('acepta coma o punto y conserva los gramos', () => {
    expect(parseKg('1,5')).toBe(1500)
    expect(parseKg(' 0.005 ')).toBe(5)
    expect(parseKg('500')).toBe(500_000)
  })
  it('rechaza cero, negativos, texto, más de 3 decimales y sobre el límite', () => {
    for (const bad of ['', '0', '-1', 'abc', '1e3', '1.2345', '500.001', '1,000.5']) expect(parseKg(bad)).toBeNull()
  })
})

describe('quoteEco', () => {
  it('coincide con los valores probados en el contrato', () => {
    expect(quoteEco(0, 1500)).toBe(parseEther('15'))
    expect(quoteEco(1, 1000)).toBe(parseEther('5'))
    expect(quoteEco(2, 250)).toBe(parseEther('2'))
    expect(quoteEco(3, 100)).toBe(parseEther('1.5'))
  })
  it('usa el orden del enum del contrato', () => {
    expect(MATERIALS.map((m) => m.id)).toEqual([0, 1, 2, 3])
  })
})
