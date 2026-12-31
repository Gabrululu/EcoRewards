import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import hardhatToolboxViem from "@nomicfoundation/hardhat-toolbox-viem";
import { configVariable, defineConfig } from "hardhat/config";

const envFile = fileURLToPath(new URL(".env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

// Admite la clave con o sin 0x. Sin .env, Hardhat la busca en su keystore cifrado.
const key = process.env.PRIVATE_KEY;
if (key && !key.startsWith("0x")) process.env.PRIVATE_KEY = `0x${key}`;
if (key === "") delete process.env.PRIVATE_KEY;

export default defineConfig({
  plugins: [hardhatToolboxViem],
  // Polkadot Hub ejecuta bytecode EVM con REVM: basta solc, sin resolc ni plugin de PolkaVM.
  solidity: {
    version: "0.8.28",
    settings: { evmVersion: "cancun", optimizer: { enabled: true, runs: 200 } },
  },
  networks: {
    localhost: { type: "http", chainType: "l1", url: "http://127.0.0.1:8545" },
    polkadotTestnet: {
      type: "http",
      chainType: "generic",
      chainId: 420420417,
      url: "https://eth-rpc-testnet.polkadot.io",
      accounts: [configVariable("PRIVATE_KEY")],
    },
  },
  chainDescriptors: {
    420420417: {
      name: "Polkadot Hub TestNet",
      blockExplorers: {
        blockscout: {
          name: "Blockscout",
          url: "https://blockscout-testnet.polkadot.io",
          apiUrl: "https://blockscout-testnet.polkadot.io/api",
        },
      },
    },
  },
  verify: { etherscan: { enabled: false }, blockscout: { enabled: true } },
});
