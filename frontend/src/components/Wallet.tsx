import { SignOut, Wallet as WalletIcon } from '@phosphor-icons/react'
import { useRef } from 'react'
import { useConnect, useConnection, useConnectors, useDisconnect } from 'wagmi'
import { chain } from '../lib/chain'
import { useBalance } from '../lib/contract'
import { errorMessage } from '../lib/errors'
import { formatEco, shortAddress } from '../lib/format'
import { t } from '../lib/i18n'

/** Con una sola wallet conecta directo. Con varias o ninguna, abre el diálogo. */
export function ConnectButton({ className = '' }: { className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const connect = useConnect()
  const discovered = useConnectors()
  // wagmi agrega un conector por wallet detectada (EIP-6963); el genérico solo sirve si no hubo ninguna.
  const named = discovered.filter((c) => c.id !== 'injected')
  const options = named.length ? named : 'ethereum' in window ? discovered : []

  function start(connector: (typeof discovered)[number]) {
    connect.mutate({ connector, chainId: chain.id }, { onSuccess: () => dialog.current?.close(), onError: () => !dialog.current?.open && dialog.current?.showModal() })
  }

  return (
    <>
      <button
        className={`btn btn-main ${className}`}
        disabled={connect.isPending}
        onClick={() => (options.length === 1 ? start(options[0]) : dialog.current?.showModal())}
      >
        <WalletIcon size={20} aria-hidden />
        {connect.isPending ? t('Conectando', 'Connecting') : t('Conectar wallet', 'Connect wallet')}
      </button>
      <dialog
        ref={dialog}
        aria-label={t(t('Conectar wallet', 'Connect wallet'), 'Connect wallet')}
        className="m-auto w-[min(27rem,calc(100vw-2rem))] rounded-panel border border-line bg-panel p-7 text-left whitespace-normal text-bone backdrop:bg-ink/80"
      >
        <h2 className="title">{options.length ? t('Elige tu wallet', 'Choose your wallet') : t('Necesitas una wallet', 'You need a wallet')}</h2>
        {options.length ? (
          <div className="mt-4 grid gap-2">
            {options.map((c) => (
              <button key={c.uid} className="btn btn-line justify-start" disabled={connect.isPending} onClick={() => start(c)}>
                {c.icon && <img src={c.icon} alt="" className="size-6" />}
                {c.name}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-soft">
            {t('Instala', 'Install')}{' '}
            <a href="https://metamask.io/download/" target="_blank" rel="noreferrer" className="font-semibold text-bone underline">
              MetaMask
            </a>{' '}
            {t('u otra wallet compatible con Ethereum y recarga esta página.', 'or another Ethereum-compatible wallet, then reload this page.')}
          </p>
        )}
        {connect.error && <p role="alert" className="mt-4 font-medium text-alert">{errorMessage(connect.error)}</p>}
        <form method="dialog" className="mt-5">
          <button className="btn btn-line">{t('Cerrar', 'Close')}</button>
        </form>
      </dialog>
    </>
  )
}

export function WalletStatus() {
  const { address, isConnected } = useConnection()
  const disconnect = useDisconnect()
  const balance = useBalance(address)
  if (!isConnected || !address) return <ConnectButton className="px-4 sm:px-6" />
  return (
    <div className="flex items-center gap-3">
      <div className="text-right leading-tight">
        <strong className="figure block text-lg">
          {balance.data === undefined ? 'ECO' : `${formatEco(balance.data)} ECO`}
        </strong>
        <span className="text-sm text-soft">{shortAddress(address)}</span>
      </div>
      <button className="btn btn-line size-12 p-0" onClick={() => disconnect.mutate()} aria-label={t('Desconectar wallet', 'Disconnect wallet')}>
        <SignOut size={20} aria-hidden />
      </button>
    </div>
  )
}
