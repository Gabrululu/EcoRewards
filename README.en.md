[Español](README.md) | **English**

![EcoRewards: recycle at a bodega in your city and earn ECO](frontend/public/og-en.png)

# EcoRewards

**[Open the demo](https://eco-rewards-demo.vercel.app/en/)**

EcoRewards rewards people who recycle. You take bottles, cans, cardboard or glass to a bodega (a neighborhood shop) in your city, the bodega weighs it, and you get ECO tokens in your wallet. Then you trade them for rewards.

Every drop-off is recorded in a contract on Polkadot Hub, so anyone can check how much was recycled, who validated it and how many ECO were issued.

> **Status:** prototype on a test network. ECO has no cash value, the rewards are examples and the contract has not been audited. It started in 2025 at NerdConf's Latin Hack and was fully rebuilt in December 2026.

## How it works

1. **The bodega registers** and leaves a deposit of 0.1 PAS, the test network's currency.
2. **You bring your recycling** and share your wallet address.
3. **The bodega weighs and validates.** The contract calculates the ECO and sends them right away.
4. **You redeem** your ECO for a reward. Those ECO are burned.

| Material | ECO per kg | Bin |
|---|---|---|
| Aluminum | 15 | Yellow |
| PET plastic | 10 | White |
| Glass | 8 | Gray |
| Paper and cardboard | 5 | Blue |

Colors follow the Peruvian technical standard NTP 900.058. Street bins may differ from city to city.

Example catalog: 10% off at a bodega (100 ECO), reusable bag (200), shopping voucher (500) and eco kit (1000).

## Try it

Open <https://eco-rewards-demo.vercel.app/en/>. You can see rates, rewards and totals without a wallet. To register a bodega, validate or redeem, you need an Ethereum-compatible wallet such as MetaMask and free PAS from the [faucet](https://faucet.polkadot.io/).

The [demo guide](DEMO_GUIDE.md) (in Spanish) walks through the whole flow.

### On your computer

You need [Node](https://nodejs.org/) 22.13 or later and [pnpm](https://pnpm.io/installation) 10.

```bash
git clone https://github.com/Gabrululu/EcoRewards.git
cd EcoRewards
pnpm install
pnpm dev
```

Open <http://localhost:5174/en/> for English or <http://localhost:5174> for Spanish. It also uses the test network contract.

## Contract and network

| | |
|---|---|
| Contract | [`0x417829014b5Cdb8d9A77fafebd59c572F4A2Bbc6`](https://blockscout-testnet.polkadot.io/address/0x417829014b5Cdb8d9A77fafebd59c572F4A2Bbc6) |
| Network | Polkadot Hub TestNet |
| Chain ID | `420420417` |
| RPC | `https://eth-rpc-testnet.polkadot.io` |
| Currency | PAS, 18 decimals |
| Explorers | [Blockscout](https://blockscout-testnet.polkadot.io) or, if it is down, [Routescan](https://polkadot.testnet.routescan.io) |

The 2025 version used Passet Hub (`420420422`), a network that no longer exists. Its contract was not migrated.

## What it guarantees and what it does not

**The contract guarantees that:**

- No ECO are created in advance: they are only issued when a drop-off is validated.
- A bodega cannot validate its own drop-offs or exceed 500 kg per day (UTC).
- A bodega gets its deposit back when it leaves, 7 days after its last validation, unless it is suspended.

**It still relies on trust:**

- The contract believes the weight the bodega reports. The daily limit and suspension reduce abuse but do not prevent it.
- A single admin account manages rewards and can suspend bodegas. A suspended bodega cannot validate or withdraw its deposit.
- Handing over the physical reward happens off-chain.

**Privacy:** drop-offs are public and linked to each wallet address.

## For developers

```
contracts/   Contract, tests and deployment (Solidity, Hardhat 3, viem)
frontend/    Website in Spanish and English (React 19, Vite 8, Tailwind 4, wagmi 3)
```

The detailed docs are in Spanish:

- [Contract](contracts/README.md): functions, events, local network and deployment.
- [Website](frontend/README.md): structure, languages, images and publishing.

Found a bug or have an idea? Open an [issue](https://github.com/Gabrululu/EcoRewards/issues). Before sending a pull request, run `pnpm test`, `pnpm typecheck` and `pnpm build`, one after another.

## License

MIT. See [LICENSE](LICENSE).
