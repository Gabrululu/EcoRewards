import { type FormEvent, useEffect, useState } from 'react'
import { type Hash, formatEther, isAddress, isAddressEqual } from 'viem'
import { useConnection } from 'wagmi'
import { BinPicker } from '../components/BinPicker'
import { ActionStatus, LoadError, NeedsContract, Notice, PageTitle, Pager, TxLink } from '../components/ui'
import { ConnectButton } from '../components/Wallet'
import { addressUrl, symbol } from '../lib/chain'
import { PAGE, useAction, useBodegas, useMinStake, useMyBodega, useStats } from '../lib/contract'
import { formatDate, formatEco, formatKg, shortAddress } from '../lib/format'
import { DAILY_LIMIT_GRAMS, MATERIALS, parseKg, quoteEco } from '../lib/materials'
import { t } from '../lib/i18n'

type Ticket = { hash: Hash; user: string; material: number; grams: number }
const EXIT_DELAY = 7n * 86_400n

function TicketView({ ticket }: { ticket: Ticket }) {
  const m = MATERIALS[ticket.material]
  return (
    <div role="status" className="ticket on-lime mt-7 max-w-sm rounded-t-panel bg-lime px-7 pt-6 pb-10 text-ink">
      <p className="font-semibold">{t('Entrega validada', 'Drop-off validated')}</p>
      <p className="figure mt-3 text-5xl">+{formatEco(quoteEco(ticket.material, ticket.grams))} ECO</p>
      <p className="mt-2">{formatKg(ticket.grams)} {t('de', 'of')} {m.short} {t('para', 'for')} {shortAddress(ticket.user)}</p>
      <p className="mt-3"><TxLink hash={ticket.hash} /></p>
    </div>
  )
}

function ValidateForm({ account }: { account: `0x${string}` }) {
  const { state, run, busy } = useAction()
  const [user, setUser] = useState('')
  const [material, setMaterial] = useState(0)
  const [kg, setKg] = useState('')
  const [touched, setTouched] = useState(false)
  const [sent, setSent] = useState<Omit<Ticket, 'hash'> | null>(null)

  const address = user.trim()
  const grams = parseKg(kg)
  const userError = !isAddress(address)
    ? t('Escribe una dirección que empiece con 0x y tenga 42 caracteres.', 'Enter an address that starts with 0x and has 42 characters.')
    : isAddressEqual(address, account)
      ? t('No puedes validar tu propia entrega.', 'You cannot validate your own drop-off.')
      : null
  const kgError = grams === null ? t('Escribe un peso entre 0.001 y 500 kg.', 'Enter a weight between 0.001 and 500 kg.') : null

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (userError || grams === null || !isAddress(address)) return
    setSent({ user: address, material, grams })
    if (await run({ functionName: 'validateRecycling', args: [address, material, grams] })) {
      setKg('')
      setUser('')
      setTouched(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="panel">
      <h2 className="title">{t('Validar una entrega', 'Validate a drop-off')}</h2>
      <div className="mt-6 max-w-xl rounded-panel bg-ink px-5 pt-9 pb-6">
        <BinPicker value={material} onChange={setMaterial} legend="Material" />
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-[2fr_1fr]">
        <div>
          <label htmlFor="user" className="mb-1.5 block font-medium">{t('Dirección de quien recicla', 'Address of the person recycling')}</label>
          <input id="user" className="field" value={user} onChange={(e) => setUser(e.target.value)} placeholder="0x…" autoComplete="off" spellCheck={false} aria-invalid={touched && !!userError} aria-describedby="user-error" />
          <p id="user-error" className="mt-1.5 text-sm text-alert">{touched && userError}</p>
        </div>
        <div>
          <label htmlFor="kg" className="mb-1.5 block font-medium">{t('Peso en kg', 'Weight in kg')}</label>
          <input id="kg" className="field tabular-nums" inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="2.5" autoComplete="off" aria-invalid={touched && !!kgError} aria-describedby="kg-error" />
          <p id="kg-error" className="mt-1.5 text-sm text-alert">{touched && kgError}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button className="btn btn-main" disabled={busy}>{busy ? t('Validando', 'Validating') : t('Validar entrega', 'Validate drop-off')}</button>
        {grams !== null && <p className="figure text-2xl text-lime">{formatEco(quoteEco(material, grams))} ECO</p>}
      </div>
      <ActionStatus state={state} />
      {state.status === 'done' && sent && <TicketView ticket={{ ...sent, hash: state.hash }} />}
    </form>
  )
}

type MyBodega = NonNullable<ReturnType<typeof useMyBodega>['data']>[1]

function Counter({ account, bodega }: { account: `0x${string}`; bodega: MyBodega }) {
  const exit = useAction()
  const now = Math.floor(Date.now() / 1000)
  const usedToday = bodega.day === Math.floor(now / 86_400) ? bodega.gramsToday : 0
  const exitAt = bodega.lastValidationAt ? bodega.lastValidationAt + EXIT_DELAY : 0n
  const locked = exitAt > BigInt(now)

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
      {bodega.suspended ? (
        <Notice title={t('Tu bodega está suspendida', 'Your bodega is suspended')}>{t('Mientras dure la suspensión no puedes validar entregas ni retirar tu depósito.', 'While suspended you cannot validate drop-offs or withdraw your deposit.')}</Notice>
      ) : (
        <ValidateForm account={account} />
      )}
      <aside>
        <h2 className="title break-words">{bodega.name}</h2>
        <dl className="mt-4 grid gap-4">
          <div><dt className="text-soft">{t('Puedes recibir hoy', 'You can take in today')}</dt><dd className="figure text-3xl">{formatKg(DAILY_LIMIT_GRAMS - usedToday)}</dd></div>
          <div><dt className="text-soft">{t('Entregas validadas', 'Validated drop-offs')}</dt><dd className="figure text-3xl">{bodega.validations}</dd></div>
          <div><dt className="text-soft">{t('Depósito', 'Deposit')}</dt><dd className="figure text-3xl">{formatEther(bodega.stake)} {symbol}</dd></div>
        </dl>
        {!bodega.suspended && (
          <details className="mt-6">
            <summary className="font-medium underline underline-offset-4">{t('Retirar mi bodega', 'Withdraw my bodega')}</summary>
            <p className="mt-3 text-soft">
              {locked
                ? t(`Podrás recuperar tu depósito desde el ${formatDate(exitAt)}, 7 días después de tu última validación.`, `You can get your deposit back from ${formatDate(exitAt)}, 7 days after your last validation.`)
                : t('Dejarás de aparecer en la lista y tu depósito volverá a tu wallet.', 'You will leave the list and your deposit will return to your wallet.')}
            </p>
            <button className="btn btn-line mt-3" disabled={locked || exit.busy} onClick={() => exit.run({ functionName: 'exitBodega' })}>
              {exit.busy ? t('Retirando', 'Withdrawing') : t('Retirar y cobrar depósito', 'Leave and get deposit back')}
            </button>
            <ActionStatus state={exit.state} />
          </details>
        )}
      </aside>
    </div>
  )
}

function RegisterForm() {
  const { state, run, busy } = useAction()
  const minStake = useMinStake()
  const [name, setName] = useState('')
  const [touched, setTouched] = useState(false)
  const clean = name.trim()
  const error = !clean ? t('Escribe el nombre de tu bodega.', 'Enter the name of your bodega.') : new TextEncoder().encode(clean).length > 64 ? t('El nombre es muy largo. Usa hasta 64 caracteres.', 'The name is too long. Use up to 64 characters.') : null

  function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (error || minStake.data === undefined) return
    void run({ functionName: 'registerBodega', args: [clean], value: minStake.data })
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-xl">
      <label htmlFor="name" className="mb-1.5 block font-medium">{t('Nombre de la bodega', 'Bodega name')}</label>
      <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="organization" aria-invalid={touched && !!error} aria-describedby="name-error" />
      <p id="name-error" className="mt-1.5 text-sm text-alert">{touched && error}</p>
      <button className="btn btn-main mt-3" disabled={busy || minStake.data === undefined}>
        {busy ? t('Registrando', 'Registering') : minStake.data === undefined ? t('Registrar', 'Register') : `${t('Registrar con', 'Register with')} ${formatEther(minStake.data)} ${symbol}`}
      </button>
      <ActionStatus state={state} />
    </form>
  )
}

function MyBodegaPanel() {
  const { address } = useConnection()
  const mine = useMyBodega(address)
  if (address && mine.isPending) return <div className="skeleton h-72" />
  if (address && mine.isError) return <LoadError retry={() => mine.refetch()} />
  if (address && mine.data?.[0]) return <Counter key={address} account={address} bodega={mine.data[1]} />
  return (
    <div className="panel">
      <h2 className="title">{t('Registra tu bodega', 'Register your bodega')}</h2>
      <p className="mt-2 mb-5 max-w-[60ch] text-soft">
        {t('El depósito respalda tus validaciones. Lo recuperas al retirarte, 7 días después de tu última entrega. Puedes recibir hasta 500 kg por día.', 'The deposit backs your validations. You get it back when you leave, 7 days after your last drop-off. You can take in up to 500 kg per day.')}
      </p>
      {address ? <RegisterForm /> : <ConnectButton />}
    </div>
  )
}

function Directory() {
  const [page, setPage] = useState(0)
  const { data, isPending, isError, refetch } = useBodegas(page)
  const stats = useStats()
  if (isPending) return <div className="skeleton h-40" />
  if (isError) return <LoadError retry={() => refetch()} />
  if (!data.length && page === 0) return <p className="max-w-[55ch] text-lg text-soft">{t('Todavía no hay bodegas registradas. La tuya puede ser la primera.', 'No bodegas registered yet. Yours could be the first.')}</p>
  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map(({ account, data: b }) => {
          const url = addressUrl(account)
          return (
            <li key={account} className="rounded-panel border border-line p-6">
              <h3 className="title break-words">{b.name}</h3>
              <p className="text-soft">
                {b.validations} {b.validations === 1 ? t('entrega', 'drop-off') : t('entregas', 'drop-offs')}, {formatEco(b.ecoIssued)} ECO {t('emitidos', 'issued')}
              </p>
              {b.suspended && <p className="font-semibold text-alert">{t('Suspendida', 'Suspended')}</p>}
              {url ? <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{shortAddress(account)}</a> : <span>{shortAddress(account)}</span>}
            </li>
          )
        })}
      </ul>
      <Pager page={page} hasNext={stats.data !== undefined && BigInt(page + 1) * PAGE < stats.data[0]} onChange={setPage} />
    </>
  )
}

export function Bodegas() {
  useEffect(() => {
    if (location.hash === '#registro') document.getElementById('registro')?.scrollIntoView()
  }, [])
  return (
    <>
      <PageTitle title="Bodegas">{t('Puntos que pesan tu reciclaje y te entregan ECO en el momento.', 'Neighborhood shops that weigh your recycling and send you ECO on the spot.')}</PageTitle>
      <div className="wrap pt-4 pb-24">
        <NeedsContract>
          <h2 className="title mb-6">{t('Dónde reciclar', 'Where to recycle')}</h2>
          <Directory />
          <div id="registro" className="mt-14"><MyBodegaPanel /></div>
        </NeedsContract>
      </div>
    </>
  )
}
