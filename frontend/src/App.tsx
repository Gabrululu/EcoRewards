import { useEffect } from 'react'
import { Link, Route, Switch, useLocation } from 'wouter'
import { WalletStatus } from './components/Wallet'
import { addressUrl, chain, contractAddress, isLocal } from './lib/chain'
import { shortAddress } from './lib/format'
import { Bodegas } from './pages/Bodegas'
import { Home } from './pages/Home'
import { MyRecycling } from './pages/MyRecycling'
import { Rewards } from './pages/Rewards'
import { lang, paths, t, translatePath } from './lib/i18n'

const LINKS = [
  [paths.rewards, t('Canjear', 'Redeem')],
  [paths.history, t('Mi reciclaje', 'My recycling')],
  [paths.bodegas, 'Bodegas'],
] as const

const TITLES: Record<string, string> = Object.fromEntries(LINKS)

/** Píldora flotante: arriba en escritorio; en móvil los enlaces bajan al alcance del pulgar. */
function Nav() {
  const [path] = useLocation()
  return (
    <header className="sticky top-3 z-10 mx-auto w-full max-w-[84rem] px-3 sm:px-6">
      <div className="flex h-16 items-center justify-between gap-3 rounded-full border border-line bg-panel px-2 sm:pl-3">
        <Link href="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-[-0.05em]" aria-label={t('EcoRewards, inicio', 'EcoRewards, home')}>
          <img src="/logo.png" alt="" width={40} height={40} className="size-10" />
          <span className="hidden sm:inline md:hidden lg:inline">eco<span className="text-lime">rewards</span></span>
        </Link>
        <nav
          aria-label={t('Principal', 'Main')}
          className="fixed inset-x-3 bottom-3 flex gap-1 rounded-full border border-line bg-panel p-1.5 md:static md:mr-auto md:ml-6 md:border-0 md:bg-transparent md:p-0"
        >
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={(active) =>
                `flex min-h-11 flex-1 items-center justify-center rounded-full px-4 font-medium whitespace-nowrap transition-colors md:flex-none ${active ? 'bg-bone text-ink' : 'hover:bg-raise'}`
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        {/* Carga completa: el idioma se fija al abrir la página */}
        <a
          href={translatePath(path, lang)}
          hrefLang={t('en', 'es')}
          lang={t('en', 'es')}
          aria-label={t('Read in English', 'Ver en español')}
          className="ml-auto grid size-11 place-items-center rounded-full font-semibold transition-colors hover:bg-raise md:ml-0"
        >
          {t('EN', 'ES')}
        </a>
        <WalletStatus />
      </div>
    </header>
  )
}

function Footer() {
  const url = contractAddress && addressUrl(contractAddress)
  return (
    <footer className="overflow-hidden border-t border-line pb-20 md:pb-0">
      <div className="wrap flex flex-col justify-between gap-6 py-10 sm:flex-row">
        <p className="max-w-[46ch] text-soft">
          {isLocal ? t('Red local de desarrollo.', 'Local development network.') : t(`Funciona en ${chain.name}, una red de pruebas. ECO no tiene valor en dinero.`, `Runs on ${chain.name}, a test network. ECO has no cash value.`)}
        </p>
        <ul className="flex flex-wrap gap-x-7 gap-y-3 font-medium underline decoration-line underline-offset-4">
          {url && <li><a className="hover:decoration-lime" href={url} target="_blank" rel="noreferrer">{t('Contrato', 'Contract')} {shortAddress(contractAddress!)}</a></li>}
          <li><a className="hover:decoration-lime" href="https://faucet.polkadot.io/" target="_blank" rel="noreferrer">{t('Pedir PAS de prueba', 'Get test PAS')}</a></li>
          <li><a className="hover:decoration-lime" href="https://github.com/Gabrululu/EcoRewards" target="_blank" rel="noreferrer">{t('Código fuente', 'Source code')}</a></li>
        </ul>
      </div>
      <p aria-hidden="true" className="giant -mb-[0.16em] text-center text-[12.6vw] whitespace-nowrap text-panel select-none">Ecorewards</p>
    </footer>
  )
}

export default function App() {
  const [path] = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = TITLES[path] ? `${TITLES[path]} | EcoRewards` : t('EcoRewards | Recicla en tu bodega y gana ECO', 'EcoRewards | Recycle at your bodega, earn ECO')
  }, [path])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-full focus:bg-lime focus:px-5 focus:py-3 focus:text-ink">{t('Saltar al contenido', 'Skip to content')}</a>
      <Nav />
      <main id="contenido" className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path={paths.rewards} component={Rewards} />
          <Route path={paths.history} component={MyRecycling} />
          <Route path={paths.bodegas} component={Bodegas} />
          <Route>
            <div className="wrap py-24">
              <h1 className="giant text-[clamp(3rem,9vw,8rem)]">{t('Esta página no existe', 'This page does not exist')}</h1>
              <Link href="/" className="btn btn-main mt-8">{t('Volver al inicio', 'Back to home')}</Link>
            </div>
          </Route>
        </Switch>
      </main>
      <Footer />
    </div>
  )
}
