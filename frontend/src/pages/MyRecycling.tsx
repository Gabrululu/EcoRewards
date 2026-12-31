import { Check, Copy } from '@phosphor-icons/react'
import { useState } from 'react'
import type { Address } from 'viem'
import { useConnection } from 'wagmi'
import { LoadError, NeedsContract, Notice, PageTitle, Pager } from '../components/ui'
import { ConnectButton } from '../components/Wallet'
import { PAGE, useBalance, useRecordCount, useRecords } from '../lib/contract'
import { formatDate, formatEco, formatKg, shortAddress } from '../lib/format'
import { MATERIALS, quoteEco } from '../lib/materials'
import { t } from '../lib/i18n'

function AddressCard({ address }: { address: Address }) {
  const [copied, setCopied] = useState<boolean | null>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return (
    <section className="panel">
      <h2 className="title">{t('Tu dirección', 'Your address')}</h2>
      <p className="mt-1 text-soft">{t('Compártela con la bodega cuando pese tu entrega.', 'Share it with the bodega when they weigh your drop-off.')}</p>
      <p className="mt-4 font-medium break-all">{address}</p>
      <button className="btn btn-line mt-4" onClick={copy}>
        {copied ? <Check size={20} aria-hidden /> : <Copy size={20} aria-hidden />}
        {copied ? t('Copiada', 'Copied') : t('Copiar dirección', 'Copy address')}
      </button>
      {copied === false && <p role="alert" className="mt-2 text-alert">{t('No se pudo copiar. Selecciona la dirección y cópiala a mano.', 'Could not copy. Select the address and copy it by hand.')}</p>}
    </section>
  )
}

function History({ address }: { address: Address }) {
  const [page, setPage] = useState(0)
  const count = useRecordCount(address)
  const records = useRecords(address, page)
  if (records.isPending || count.isPending) return <div className="skeleton h-64" />
  if (records.isError || count.isError) return <LoadError retry={() => { records.refetch(); count.refetch() }} />
  if (count.data === 0n) return <Notice title={t('Aún no tienes entregas', 'No drop-offs yet')}>{t('Lleva tu reciclaje a una bodega. Cada pesaje quedará guardado aquí.', 'Take your recycling to a bodega. Every weigh-in will be saved here.')}</Notice>
  return (
    <section>
      <h2 className="title">{t('Tus entregas', 'Your drop-offs')}</h2>
      <ul className="mt-5 grid gap-2">
        {records.data.map((r, i) => {
          const m = MATERIALS[r.material]
          return (
            <li key={`${page}-${i}`} className="grid grid-cols-[5rem_1fr_auto] items-center gap-4 overflow-hidden rounded-panel bg-panel pr-5 sm:pr-7">
              <span style={{ background: m.fill, color: m.ink }} className="grid h-full min-h-20 place-items-center font-bold whitespace-nowrap">{m.code}</span>
              <span className="py-3">
                <strong className="block font-semibold">{formatKg(r.grams)} {t('de', 'of')} {m.short}</strong>
                <span className="text-sm text-soft">{formatDate(r.timestamp)}, bodega {shortAddress(r.bodega)}</span>
              </span>
              <strong className="figure text-2xl whitespace-nowrap text-lime">+{formatEco(quoteEco(r.material, r.grams))}</strong>
            </li>
          )
        })}
      </ul>
      <Pager page={page} hasNext={BigInt(page + 1) * PAGE < count.data} onChange={setPage} />
    </section>
  )
}

function Account() {
  const { address } = useConnection()
  const balance = useBalance(address)
  if (!address) return <Notice title={t('Conecta tu wallet', 'Connect your wallet')} action={<ConnectButton />}>{t('Así verás tu saldo y cada entrega que hiciste.', 'You will see your balance and every drop-off you made.')}</Notice>
  return (
    <div className="grid gap-8 lg:grid-cols-[26rem_1fr] lg:items-start">
      <div className="grid gap-4">
        <section className="on-lime rounded-panel bg-lime p-6 text-ink sm:p-9">
          <h2 className="title">{t('Tu saldo', 'Your balance')}</h2>
          <p className="figure mt-6 text-5xl leading-none sm:text-6xl">
            {balance.data !== undefined ? `${formatEco(balance.data)} ECO` : balance.isError ? t('Sin conexión', 'No connection') : <span className="block h-14 w-40 animate-pulse rounded-field bg-lime-dark" />}
          </p>
        </section>
        <AddressCard address={address} />
      </div>
      <History key={address} address={address} />
    </div>
  )
}

export function MyRecycling() {
  return (
    <>
      <PageTitle title={t('Mi reciclaje', 'My recycling')}>{t('Tu saldo y todas las entregas que las bodegas validaron para ti.', 'Your balance and every drop-off bodegas validated for you.')}</PageTitle>
      <div className="wrap pt-4 pb-24"><NeedsContract><Account /></NeedsContract></div>
    </>
  )
}
