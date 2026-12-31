import { ArrowSquareOut, WarningCircle } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { contractAddress, txUrl } from '../lib/chain'
import type { ActionState } from '../lib/contract'
import { t } from '../lib/i18n'

export function PageTitle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="wrap pt-14 pb-8 sm:pt-24 sm:pb-12">
      <h1 className="giant text-[clamp(3rem,11vw,9.5rem)]">
        {title}
        <span className="text-lime">.</span>
      </h1>
      <p className="mt-6 max-w-[46ch] text-xl text-soft">{children}</p>
    </header>
  )
}

export function Notice({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="panel max-w-2xl">
      <h2 className="title">{title}</h2>
      <p className="mt-2 text-soft">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function LoadError({ retry }: { retry: () => void }) {
  return (
    <Notice
      title={t('No pudimos leer la red', 'We could not read the network')}
      action={<button className="btn btn-line" onClick={retry}>{t('Reintentar', 'Try again')}</button>}
    >
      {t('Polkadot Hub no respondió. Tus ECO siguen seguros en tu cuenta.', 'Polkadot Hub did not respond. Your ECO are still safe in your account.')}
    </Notice>
  )
}

/** Mientras no haya contrato en la red activa, las páginas lo dicen en vez de mostrar datos inventados. */
export function NeedsContract({ children }: { children: ReactNode }) {
  if (contractAddress) return children
  return (
    <Notice title={t('Aún no abrimos en esta red', 'Not open on this network yet')}>
      {t(
        'Las bodegas y los premios aparecerán aquí cuando el contrato esté desplegado.',
        'Bodegas and rewards will show up here once the contract is deployed.',
      )}
    </Notice>
  )
}

export function TxLink({ hash }: { hash: string }) {
  const url = txUrl(hash)
  if (!url) return null
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold underline underline-offset-4">
      {t('Ver transacción', 'View transaction')} <ArrowSquareOut size={16} aria-hidden />
    </a>
  )
}

export function ActionStatus({ state }: { state: ActionState }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {state.status === 'wallet' && <p className="mt-3 text-soft">{t('Confirma la operación en tu wallet.', 'Confirm the operation in your wallet.')}</p>}
      {state.status === 'mining' && <p className="mt-3 text-soft">{t('Registrando en la red. Tarda unos segundos.', 'Recording on the network. It takes a few seconds.')}</p>}
      {state.status === 'error' && (
        <p className="mt-3 flex items-start gap-2 font-medium text-alert">
          <WarningCircle size={20} className="mt-0.5 shrink-0" aria-hidden />
          {state.message}
        </p>
      )}
    </div>
  )
}

export function Pager({ page, hasNext, onChange }: { page: number; hasNext: boolean; onChange: (page: number) => void }) {
  if (page === 0 && !hasNext) return null
  return (
    <div className="mt-6 flex gap-3">
      <button className="btn btn-line" disabled={page === 0} onClick={() => onChange(page - 1)}>{t('Anteriores', 'Previous')}</button>
      <button className="btn btn-line" disabled={!hasNext} onClick={() => onChange(page + 1)}>{t('Siguientes', 'Next')}</button>
    </div>
  )
}
