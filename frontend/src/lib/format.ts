import { formatUnits } from 'viem'
import { t } from './i18n'

const locale = t('es-PE', 'en-US')
const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })

export const formatEco = (value: bigint) => number.format(Number(formatUnits(value, 18)))
export const formatKg = (grams: number | bigint) => `${number.format(Number(grams) / 1000)} kg`
export const formatDate = (seconds: bigint) => date.format(new Date(Number(seconds) * 1000))
export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`
