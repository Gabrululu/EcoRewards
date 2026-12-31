import { BeerBottle, Cylinder, type Icon, Package, Recycle } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'wouter'
import { BinPicker } from '../components/BinPicker'
import { NeedsContract } from '../components/ui'
import { VoxelScene } from '../components/VoxelScene'
import { useStats } from '../lib/contract'
import { formatEco, formatKg } from '../lib/format'
import { MATERIALS, quoteEco } from '../lib/materials'
import { paths, t } from '../lib/i18n'

/** Icono dentro de un titular, a la altura de las mayúsculas. */
function Glyph({ icon: Symbol, className = 'bg-lime text-ink' }: { icon: Icon; className?: string }) {
  return (
    <span aria-hidden="true" className={`mx-[0.12em] inline-block size-[0.7em] overflow-hidden rounded-[0.18em] ${className}`}>
      <Symbol weight="bold" className="m-[0.1em] size-[0.5em]" />
    </span>
  )
}

function Hero() {
  return (
    <section className="relative -mt-19 overflow-hidden pt-19">
      <div className="wrap relative flex flex-col lg:min-h-[min(52rem,calc(100dvh-4.75rem))] lg:justify-center lg:py-12">
        <VoxelScene className="order-2 h-72 sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[46%]" />
        <div className="pointer-events-none relative pt-12 lg:max-w-[62%] lg:pt-0">
          <h1 className="giant text-[min(12.4vw,5.5rem)] whitespace-nowrap lg:text-[clamp(3.5rem,min(7vw,12.5vh),7.5rem)]">
            <span className="block">{t('Botellas', 'Bottles')}<Glyph icon={BeerBottle} /></span>
            <span className="block">{t('Latas', 'Cans')}<Glyph icon={Cylinder} className="bg-[#ffc51f] text-ink" /></span>
            <span className="block">{t('Cartón', 'Boxes')}<Glyph icon={Package} className="bg-[#4d86ff] text-ink" /></span>
            <span className="block text-lime">{t('Todo suma.', 'It adds up.')}</span>
          </h1>
          <p className="mt-6 max-w-[36ch] text-lg leading-snug sm:text-xl">
            {t(
              'Llévalos a una bodega de tu ciudad, recibe ECO según el peso y canjéalos por premios.',
              'Take them to a bodega in your city, get ECO by weight and trade it for rewards.',
            )}
          </p>
          <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
            <Link href={paths.bodegas} className="btn btn-main">{t('Ver bodegas', 'See bodegas')}</Link>
            <a href="#calcular" className="btn btn-line bg-ink">{t('Calcular mis ECO', 'Calculate my ECO')}</a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Belt() {
  const run = (
    <ul className="flex shrink-0 items-center">
      {[...MATERIALS, ...MATERIALS].map((m, i) => (
        <li key={i} className="flex items-center gap-6 pr-6 whitespace-nowrap sm:gap-10 sm:pr-10">
          <span className="giant text-4xl sm:text-6xl">{m.name}</span>
          <span style={{ background: m.fill, color: m.ink }} className="rounded-full px-4 py-1.5 text-lg font-bold sm:text-2xl">{m.code}</span>
        </li>
      ))}
    </ul>
  )
  return (
    <div aria-hidden="true" className="belt-wrap overflow-hidden border-y border-line py-7 sm:py-9">
      <div className="belt flex w-max">{run}{run}</div>
    </div>
  )
}

function Calculator() {
  const [material, setMaterial] = useState(0)
  const [grams, setGrams] = useState(2500)
  return (
    <section id="calcular" className="on-lime scroll-mt-0 bg-lime text-ink">
      <div className="wrap py-20 sm:py-28">
        <h2 className="giant text-[clamp(2.6rem,7vw,6.5rem)]">{t('¿Cuánto pesa tu bolsa?', 'How heavy is your bag?')}</h2>
        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[7fr_6fr] lg:items-center lg:gap-14">
          <div className="on-dark rounded-panel bg-ink p-5 pt-10 text-bone sm:p-9 sm:pt-12">
            <BinPicker value={material} onChange={setMaterial} legend={t('Elige un material para calcular cuánto ganas', 'Choose a material to see how much you earn')} />
            <label className="mt-9 block">
              <span className="flex items-baseline justify-between gap-4 text-lg">
                <span>{t('Kilos de', 'Kilos of')} {MATERIALS[material].short}</span>
                <strong className="figure text-2xl">{formatKg(grams)}</strong>
              </span>
              <input
                type="range"
                min={100}
                max={20_000}
                step={100}
                value={grams}
                aria-valuetext={formatKg(grams)}
                onChange={(e) => setGrams(Number(e.target.value))}
                className="mt-3 h-8 w-full cursor-pointer accent-lime"
              />
            </label>
          </div>
          <output className="block">
            <span className="figure block text-[clamp(6rem,17vw,15rem)] leading-[0.8]">{formatEco(quoteEco(material, grams))}</span>
            <span className="mt-5 block text-xl font-semibold sm:text-2xl">ECO, {t('a', 'at')} {MATERIALS[material].rate} {t('por kilo', 'per kilo')}</span>
          </output>
        </div>
      </div>
    </section>
  )
}

const STORY = t(
  'Separa por material. Tu bodega pesa y registra cada gramo. Los ECO llegan a tu wallet al instante. Canjéalos por premios.',
  'Sort by material. Your bodega weighs and records every gram. ECO lands in your wallet right away. Trade it for rewards.',
).split(' ')

function Story() {
  return (
    <section className="wrap py-28 sm:py-44">
      <h2 className="sr-only">{t('Cómo funciona', 'How it works')}</h2>
      <p className="giant text-[clamp(2.4rem,6.6vw,6.25rem)] leading-[1.02]">
        {STORY.map((word, i) => (
          <span key={i}>
            <span className="lit" style={{ '--i': i % 5 } as React.CSSProperties}>{word}</span>{' '}
          </span>
        ))}
        <Glyph icon={Recycle} />
      </p>
    </section>
  )
}

function Materials() {
  const [open, setOpen] = useState(3)
  return (
    <section className="wrap pb-24 sm:pb-36">
      <h2 className="giant text-[clamp(2.4rem,5.4vw,5rem)]">{t('Cada color, un material', 'One color per material')}</h2>
      <p className="mt-5 max-w-[60ch] text-lg text-soft">
        {t(
          'Usamos los colores de la norma peruana NTP 900.058 para instituciones y comercios. En la calle pueden cambiar según tu ciudad.',
          'We use the colors of the Peruvian standard NTP 900.058 for institutions and shops. Street bins may differ in your city.',
        )}
      </p>
      <div className="mt-10 flex flex-col gap-3 lg:h-[30rem] lg:flex-row">
        {MATERIALS.map((m) => {
          const active = open === m.id
          return (
            <article
              key={m.id}
              style={{ background: m.fill, color: m.ink }}
              className={`relative min-w-0 overflow-hidden rounded-panel transition-[flex-grow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] lg:basis-0 ${active ? 'lg:grow-[3.4]' : 'lg:grow'}`}
            >
              <h3>
                <button
                  className="flex w-full items-center justify-between gap-4 p-6 text-left -outline-offset-8! outline-current! after:absolute after:inset-0 lg:p-7"
                  aria-expanded={active}
                  aria-controls={`material-${m.id}`}
                  onClick={() => setOpen(m.id)}
                >
                  <span className="text-xl leading-tight font-bold tracking-tight">{m.name}</span>
                  <span className="font-bold whitespace-nowrap">{m.code}</span>
                </button>
              </h3>
              <div id={`material-${m.id}`} hidden={!active} className="px-6 pb-7 lg:w-[34rem] lg:max-w-[45vw] lg:px-7">
                <p className="max-w-[40ch] text-lg"><strong>{t('Sí.', 'Yes.')}</strong> {m.yes}</p>
                <p className="mt-3 max-w-[40ch] text-lg"><strong>No.</strong> {m.no}</p>
              </div>
              <p className="flex items-end gap-2 px-6 pb-6 lg:absolute lg:bottom-0 lg:left-0 lg:px-7">
                <span className={`figure leading-[0.8] transition-[font-size] duration-500 ${active ? 'text-8xl lg:text-[11rem]' : 'text-6xl lg:text-7xl'}`}>{m.rate}</span>
                <span className="font-semibold">ECO/kg</span>
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Totals() {
  const { data, isPending, isError, refetch } = useStats()
  if (isPending) return <div className="skeleton h-64" />
  if (isError)
    return (
      <p className="text-xl">
        {t('No pudimos leer la red.', 'We could not read the network.')}{' '}
        <button className="font-semibold underline underline-offset-4" onClick={() => refetch()}>{t('Reintentar', 'Try again')}</button>
      </p>
    )
  const [bodegas, records, , supply, grams] = data
  const total = grams.reduce((a, b) => a + b, 0n)
  return (
    <>
      <p className="figure text-[clamp(5rem,20vw,18rem)] leading-[0.8]">
        {formatKg(total).replace(' kg', '')}
        <span className="ml-[0.3em] text-[0.3em] tracking-[-0.02em] text-lime">kg</span>
      </p>
      {total === 0n ? (
        <p className="mt-9 max-w-[42ch] text-xl text-soft">{t('El contador acaba de empezar. La primera entrega que valide una bodega aparecerá aquí.', 'The counter just started. The first drop-off a bodega validates will show up here.')}</p>
      ) : (
        <>
          <p className="mt-7 text-xl text-soft">
            {t('en', 'in')} {String(records)} {records === 1n ? t('entrega', 'drop-off') : t('entregas', 'drop-offs')}, {String(bodegas)} {bodegas === 1n ? 'bodega' : 'bodegas'} {t('y', 'and')}{' '}
            {formatEco(supply)} ECO {t('en circulación', 'in circulation')}
          </p>
          <dl className="mt-10 flex flex-col gap-2 sm:h-40 sm:flex-row">
            {MATERIALS.map((m) => grams[m.id] > 0n && (
              <div key={m.id} style={{ background: m.fill, color: m.ink, flexGrow: Number(grams[m.id]) }} className="flex min-w-36 justify-between gap-3 rounded-panel p-5 sm:basis-0 sm:flex-col">
                <dt className="font-semibold">{m.name}</dt>
                <dd className="figure text-2xl">{formatKg(grams[m.id])}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </>
  )
}

export function Home() {
  return (
    <>
      <Hero />
      <Belt />
      <Calculator />
      <Story />
      <Materials />
      <section className="border-t border-line">
        <div className="wrap py-24 sm:py-32">
          <h2 className="title mb-6">{t('Reciclado hasta hoy', 'Recycled so far')}</h2>
          <NeedsContract><Totals /></NeedsContract>
        </div>
      </section>
      <section className="on-lime wrap pb-6">
        <div className="rounded-panel bg-lime p-7 text-ink sm:p-14">
          <h2 className="giant text-[clamp(2.6rem,8vw,7.5rem)]">{t('¿Tienes una bodega?', 'Do you run a bodega?')}</h2>
          <div className="mt-8 flex flex-col items-start justify-between gap-7 md:flex-row md:items-end">
            <p className="max-w-[42ch] text-xl">
              {t('Deja un depósito, recibe reciclaje y emite ECO a tus vecinos. El depósito vuelve a ti cuando te retiras.', 'Leave a deposit, take in recycling and send ECO to your neighbors. You get the deposit back when you leave.')}
            </p>
            <Link href={`${paths.bodegas}#registro`} className="btn btn-ink">{t('Registrar mi bodega', 'Register my bodega')}</Link>
          </div>
        </div>
      </section>
    </>
  )
}
