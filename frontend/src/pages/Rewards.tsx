import { Minus, Plus } from '@phosphor-icons/react'
import { useState } from 'react'
import { useConnection } from 'wagmi'
import { ActionStatus, LoadError, NeedsContract, Notice, PageTitle, TxLink } from '../components/ui'
import { ConnectButton } from '../components/Wallet'
import { useAction, useBalance, useRewards } from '../lib/contract'
import { formatEco } from '../lib/format'
import { lang, t } from '../lib/i18n'

type Reward = { name: string; cost: bigint; stock: number; active: boolean }

/** El contrato guarda los nombres en español. Los premios nuevos salen tal cual hasta traducirlos aquí. */
const NAMES_EN: Record<string, string> = {
  'Descuento 10% en bodega': '10% off at a bodega',
  'Bolsa reutilizable': 'Reusable bag',
  'Cupón de compra': 'Shopping voucher',
  'Kit ecológico': 'Eco kit',
}

function RewardRow({ id, reward }: { id: number; reward: Reward }) {
  const { address } = useConnection()
  const balance = useBalance(address)
  const { state, run, busy } = useAction()
  const [quantity, setQuantity] = useState(1)
  const count = Math.max(1, Math.min(quantity, reward.stock))
  const total = reward.cost * BigInt(count)
  const missing = balance.data === undefined ? 0n : total - balance.data
  const name = lang === 'en' ? (NAMES_EN[reward.name] ?? reward.name) : reward.name
  const change = (delta: number) => setQuantity(Math.max(1, Math.min(reward.stock, count + delta)))

  return (
    <li className="flex flex-col">
      <div className="coupon flex flex-1 flex-col rounded-panel bg-panel">
      <div className="flex flex-1 flex-col gap-10 p-7 sm:p-9">
      <div className="flex items-start justify-between gap-5">
        <h2 className="title">{name}</h2>
        <p className="pt-1 whitespace-nowrap text-soft">{reward.stock === 0 ? t('Agotado', 'Sold out') : t(`Quedan ${reward.stock}`, `${reward.stock} left`)}</p>
      </div>
      <p className="figure mt-auto text-[clamp(4.5rem,11vw,9rem)] leading-[0.8] text-lime">
        {formatEco(reward.cost)}
        <span className="ml-2 text-2xl tracking-normal text-bone">ECO</span>
      </p>
      </div>
      <div className="flex h-27 flex-col justify-center border-t-2 border-dashed border-line px-7 sm:px-9">
        {!address ? (
          <ConnectButton className="w-full" />
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex h-12 items-center rounded-full border border-line px-1">
              <button className="grid size-11 place-items-center disabled:opacity-40" disabled={busy || count <= 1} onClick={() => change(-1)} aria-label={`${t('Quitar uno', 'Remove one')}: ${name}`}>
                <Minus size={18} aria-hidden />
              </button>
              <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{count}</span>
              <button className="grid size-11 place-items-center disabled:opacity-40" disabled={busy || count >= reward.stock} onClick={() => change(1)} aria-label={`${t('Agregar uno', 'Add one')}: ${name}`}>
                <Plus size={18} aria-hidden />
              </button>
            </div>
            <button
              className="btn btn-main flex-1"
              disabled={busy || reward.stock === 0 || balance.data === undefined || missing > 0n}
              onClick={() => run({ functionName: 'redeemReward', args: [BigInt(id), count, total] })}
            >
              {busy ? t('Canjeando', 'Redeeming') : t('Canjear', 'Redeem')}
            </button>
          </div>
        )}
        {address && missing > 0n && reward.stock > 0 && <p className="mt-1 text-sm text-soft">{t('Te faltan', 'You need')} {formatEco(missing)} {t('ECO', 'more ECO')}</p>}
      </div>
      </div>
      <div className="hidden px-7 pt-2 has-[p]:block sm:px-9">
        <ActionStatus state={state} />
        {state.status === 'done' && (
          <p role="status" className="mt-2 font-medium">{t('Canje registrado. Muestra la transacción en la bodega para recoger tu premio.', 'Redeemed. Show the transaction at the bodega to pick up your reward.')} <TxLink hash={state.hash} /></p>
        )}
      </div>
    </li>
  )
}

function Catalog() {
  const { data, isPending, isError, refetch } = useRewards()
  if (isPending) return <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-80" />)}</div>
  if (isError) return <LoadError retry={() => refetch()} />
  const visible = data.map((reward, id) => ({ reward, id })).filter(({ reward }) => reward.active)
  if (!visible.length) return <Notice title={t('No hay premios por ahora', 'No rewards right now')}>{t('Tus ECO no vencen. Vuelve pronto para ver el nuevo catálogo.', 'Your ECO do not expire. Come back soon for the new catalog.')}</Notice>
  return <ul className="grid gap-4 md:grid-cols-2">{visible.map(({ reward, id }) => <RewardRow key={id} id={id} reward={reward} />)}</ul>
}

export function Rewards() {
  return (
    <>
      <PageTitle title={t('Canjea tus ECO', 'Redeem your ECO')}>{t('Elige un premio y págalo con lo que ganaste reciclando.', 'Pick a reward and pay for it with what you earned recycling.')}</PageTitle>
      <div className="wrap pt-4 pb-24"><NeedsContract><Catalog /></NeedsContract></div>
    </>
  )
}
