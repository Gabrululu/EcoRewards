import { t } from './i18n'

/**
 * El índice coincide con el enum Material del contrato.
 * Colores: NTP 900.058 (ámbito no municipal). Códigos: identificación internacional de materiales.
 */
export const MATERIALS = [
  {
    id: 0,
    name: t('Plástico PET', 'PET plastic'),
    short: t('plástico', 'plastic'),
    code: 'PET 1',
    rate: 10,
    fill: '#eff3e8',
    shade: '#cbd3c4',
    ink: '#101311',
    yes: t('Botellas de agua y gaseosa, vacías y aplastadas.', 'Water and soda bottles, empty and crushed.'),
    no: t('Bolsas, tecnopor y envases con aceite.', 'Bags, styrofoam and oily containers.'),
  },
  {
    id: 1,
    name: t('Papel y cartón', 'Paper and cardboard'),
    short: t('papel y cartón', 'paper and cardboard'),
    code: 'PAP 20',
    rate: 5,
    fill: '#4d86ff',
    shade: '#2f66dc',
    ink: '#101311',
    yes: t('Cajas desarmadas, periódicos y cuadernos.', 'Flattened boxes, newspapers and notebooks.'),
    no: t('Papel higiénico, servilletas y cartón con grasa.', 'Toilet paper, napkins and greasy cardboard.'),
  },
  {
    id: 2,
    name: t('Vidrio', 'Glass'),
    short: t('vidrio', 'glass'),
    code: 'GL 70',
    rate: 8,
    fill: '#a9b5b8',
    shade: '#828d91',
    ink: '#101311',
    yes: t('Botellas y frascos enjuagados, sin tapa.', 'Rinsed bottles and jars, lids off.'),
    no: t('Focos, espejos y vidrio roto suelto.', 'Light bulbs, mirrors and loose broken glass.'),
  },
  {
    id: 3,
    name: t('Aluminio', 'Aluminum'),
    short: t('aluminio', 'aluminum'),
    code: 'ALU 41',
    rate: 15,
    fill: '#ffc51f',
    shade: '#d99f00',
    ink: '#101311',
    yes: t('Latas de bebida limpias y aplastadas.', 'Clean, crushed drink cans.'),
    no: t('Aerosoles, pilas y papel aluminio sucio.', 'Aerosols, batteries and dirty foil.'),
  },
] as const

export type Material = (typeof MATERIALS)[number]
export const DAILY_LIMIT_GRAMS = 500_000

/** Convierte "1,5" o "1.5" kg a gramos enteros. Devuelve null si no es un peso válido. */
export function parseKg(input: string): number | null {
  const text = input.trim().replace(',', '.')
  if (!/^\d+(\.\d{1,3})?$/.test(text)) return null
  const grams = Math.round(Number(text) * 1000)
  return grams > 0 && grams <= DAILY_LIMIT_GRAMS ? grams : null
}

/** Mismo cálculo que quote() en el contrato: tarifa por kg con 18 decimales. */
export function quoteEco(materialId: number, grams: number): bigint {
  return BigInt(grams) * BigInt(MATERIALS[materialId].rate) * 10n ** 15n
}
