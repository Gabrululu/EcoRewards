import { QueryClient } from '@tanstack/react-query'
import { type Address, defineChain } from 'viem'
import { hardhat } from 'viem/chains'
import { createConfig, http } from 'wagmi'
import { injected } from 'wagmi/connectors'
import deployments from '../contract/deployments.json'

/** Sustituye a Passet Hub (420420422), apagada. viem aún no incluye esta red. */
export const polkadotHubTestnet = defineChain({
  id: 420420417,
  name: 'Polkadot Hub TestNet',
  nativeCurrency: { name: 'Paseo', symbol: 'PAS', decimals: 18 },
  rpcUrls: { default: { http: ['https://eth-rpc-testnet.polkadot.io'] } },
  blockExplorers: { default: { name: 'Blockscout', url: 'https://blockscout-testnet.polkadot.io' } },
  testnet: true,
})

export const isLocal = import.meta.env.MODE === 'localchain'
export const chain = isLocal ? hardhat : polkadotHubTestnet
export const contractAddress = (deployments as Record<string, string>)[chain.id] as Address | undefined
export const symbol = isLocal ? 'ETH' : 'PAS'

const explorer = polkadotHubTestnet.blockExplorers.default.url
export const txUrl = (hash: string) => (isLocal ? undefined : `${explorer}/tx/${hash}`)
export const addressUrl = (address: string) => (isLocal ? undefined : `${explorer}/address/${address}`)

export const wagmiConfig = createConfig({
  chains: [chain],
  connectors: [injected()],
  transports: {
    [hardhat.id]: http(),
    [polkadotHubTestnet.id]: http(import.meta.env.VITE_RPC_URL || undefined),
  },
})

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 15_000, retry: 1 } },
})

declare module 'wagmi' {
  interface Register {
    config: typeof wagmiConfig
  }
}
