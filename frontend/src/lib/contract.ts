import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import type { Address, Hash } from 'viem'
import { useConfig, useConnection, useReadContract } from 'wagmi'
import { simulateContract, switchChain, waitForTransactionReceipt, writeContract } from 'wagmi/actions'
import { ecoRewardsAbi as abi } from '../contract/abi'
import { chain, contractAddress as address } from './chain'
import { errorMessage } from './errors'
import { t } from './i18n'

const base = { abi, address, chainId: chain.id } as const
const enabled = Boolean(address)
export const PAGE = 20n

export const useStats = () => useReadContract({ ...base, functionName: 'getStats', query: { enabled } })
export const useRewards = () => useReadContract({ ...base, functionName: 'getRewards', query: { enabled } })
export const useMinStake = () => useReadContract({ ...base, functionName: 'minStake', query: { enabled } })
export const useBodegas = (page: number) =>
  useReadContract({ ...base, functionName: 'getBodegas', args: [BigInt(page) * PAGE, PAGE], query: { enabled } })

export const useBalance = (user?: Address) =>
  useReadContract({ ...base, functionName: 'balanceOf', args: user && [user], query: { enabled: enabled && !!user } })
export const useMyBodega = (user?: Address) =>
  useReadContract({ ...base, functionName: 'getBodega', args: user && [user], query: { enabled: enabled && !!user } })
export const useRecordCount = (user?: Address) =>
  useReadContract({ ...base, functionName: 'userRecordCount', args: user && [user], query: { enabled: enabled && !!user } })
export const useRecords = (user: Address | undefined, page: number) =>
  useReadContract({
    ...base,
    functionName: 'getUserRecords',
    args: user && [user, BigInt(page) * PAGE, PAGE],
    query: { enabled: enabled && !!user },
  })

type Call =
  | { functionName: 'registerBodega'; args: [string]; value: bigint }
  | { functionName: 'exitBodega'; args?: undefined; value?: undefined }
  | { functionName: 'validateRecycling'; args: [Address, number, number]; value?: undefined }
  | { functionName: 'redeemReward'; args: [bigint, number, bigint]; value?: undefined }

export type ActionState =
  | { status: 'idle' }
  | { status: 'wallet' }
  | { status: 'mining'; hash: Hash }
  | { status: 'done'; hash: Hash }
  | { status: 'error'; message: string }

/** Simula, firma y espera la confirmación. Cada botón usa su propia instancia. */
export function useAction() {
  const config = useConfig()
  const queryClient = useQueryClient()
  const { address: account, chainId } = useConnection()
  const [state, setState] = useState<ActionState>({ status: 'idle' })
  const running = useRef(false)

  async function run(call: Call): Promise<boolean> {
    if (running.current || !account || !address) return false
    running.current = true
    setState({ status: 'wallet' })
    try {
      if (chainId !== chain.id) await switchChain(config, { chainId: chain.id })
      const { request } = await simulateContract(config, { ...base, address, account, ...call } as never)
      const hash = await writeContract(config, request as never)
      setState({ status: 'mining', hash })
      const receipt = await waitForTransactionReceipt(config, { hash, chainId: chain.id })
      if (receipt.status !== 'success') {
        setState({ status: 'error', message: t('La red rechazó la transacción.', 'The network rejected the transaction.') })
        return false
      }
      await queryClient.invalidateQueries()
      setState({ status: 'done', hash })
      return true
    } catch (error) {
      setState({ status: 'error', message: errorMessage(error) })
      return false
    } finally {
      running.current = false
    }
  }

  return { state, run, busy: state.status === 'wallet' || state.status === 'mining', reset: () => setState({ status: 'idle' }) }
}
