import { BaseError, ContractFunctionRevertedError } from 'viem'
import { formatDate, formatKg } from './format'
import { t } from './i18n'

const MESSAGES: Record<string, string | ((arg: bigint) => string)> = {
  InsufficientStake: t('El depósito es menor al mínimo.', 'The deposit is below the minimum.'),
  InvalidName: t('El nombre debe tener entre 1 y 64 caracteres.', 'The name must be 1 to 64 characters long.'),
  AlreadyRegistered: t('Esta cuenta ya tiene una bodega registrada.', 'This account already has a registered bodega.'),
  NotABodega: t('Esta cuenta no es una bodega registrada.', 'This account is not a registered bodega.'),
  BodegaSuspended: t('Esta bodega está suspendida.', 'This bodega is suspended.'),
  SelfValidation: t('Una bodega no puede validar su propia entrega.', 'A bodega cannot validate its own drop-off.'),
  InvalidWeight: t('El peso debe ser mayor que cero.', 'The weight must be greater than zero.'),
  DailyLimitExceeded: (left) => t(`Supera el límite diario. Hoy puedes validar ${formatKg(left)} más.`, `Over the daily limit. You can validate ${formatKg(left)} more today.`),
  ExitTooEarly: (at) => t(`Podrás retirar el depósito desde el ${formatDate(at)}.`, `You can withdraw the deposit from ${formatDate(at)}.`),
  RewardUnavailable: t('Este premio se agotó o ya no está disponible.', 'This reward is sold out or no longer available.'),
  UnknownReward: t('Este premio no existe.', 'This reward does not exist.'),
  CostAboveMaximum: t('El precio del premio cambió. Revísalo y vuelve a intentar.', 'The price of this reward changed. Check it and try again.'),
  ERC20InsufficientBalance: t('No tienes suficientes ECO para este canje.', 'You do not have enough ECO for this reward.'),
}

export function errorMessage(error: unknown): string {
  if (!(error instanceof BaseError)) return t('Algo falló. Vuelve a intentarlo.', 'Something went wrong. Try again.')
  const revert = error.walk((e) => e instanceof ContractFunctionRevertedError)
  if (revert instanceof ContractFunctionRevertedError) {
    const message = MESSAGES[revert.data?.errorName ?? '']
    if (typeof message === 'function') return message(BigInt((revert.data?.args?.[0] as bigint) ?? 0n))
    return message ?? t('El contrato rechazó la operación.', 'The contract rejected the operation.')
  }
  const names = new Set<string>()
  error.walk((e) => (names.add((e as Error).name), false))
  if (names.has('UserRejectedRequestError')) return t('Cancelaste la operación en tu wallet.', 'You canceled the operation in your wallet.')
  if (names.has('InsufficientFundsError')) return t('No tienes saldo suficiente para pagar la red. Pide PAS en el faucet.', 'You do not have enough balance for the network fee. Get PAS from the faucet.')
  if (names.has('HttpRequestError') || names.has('TimeoutError')) return t('No hay conexión con la red. Vuelve a intentarlo.', 'Cannot reach the network. Try again.')
  return error.shortMessage
}
