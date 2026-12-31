// Tras desplegar: carga el catálogo inicial (si está vacío) y pasa ABI y dirección a la web.
import { readFile, writeFile } from "node:fs/promises";
import hre, { network } from "hardhat";
import { parseEther, type Address } from "viem";

const REWARDS = [
  { name: "Descuento 10% en bodega", cost: "100", stock: 50 },
  { name: "Bolsa reutilizable", cost: "200", stock: 30 },
  { name: "Cupón de compra", cost: "500", stock: 20 },
  { name: "Kit ecológico", cost: "1000", stock: 10 },
] as const;

const root = new URL("../../", import.meta.url);
const { viem } = await network.create();
const client = await viem.getPublicClient();
const chainId = await client.getChainId();

const deployed = JSON.parse(
  await readFile(new URL(`contracts/ignition/deployments/chain-${chainId}/deployed_addresses.json`, root), "utf8"),
) as Record<string, Address>;
const address = deployed["EcoRewardsModule#EcoRewards"];
const eco = await viem.getContractAt("EcoRewards", address);

if ((await eco.read.getRewards()).length === 0) {
  for (const r of REWARDS) {
    const hash = await eco.write.addReward([r.name, parseEther(r.cost), r.stock]);
    const receipt = await client.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error(`No se pudo crear el premio ${r.name}`);
    console.log(`Premio creado: ${r.name}`);
  }
}

const { abi } = await hre.artifacts.readArtifact("EcoRewards");
await writeFile(
  new URL("frontend/src/contract/abi.ts", root),
  `// Generado por contracts/scripts/setup.ts. No editar a mano.\nexport const ecoRewardsAbi = ${JSON.stringify(abi, null, 2)} as const;\n`,
);
const deploymentsFile = new URL("frontend/src/contract/deployments.json", root);
const deployments = JSON.parse(await readFile(deploymentsFile, "utf8"));
deployments[chainId] = address;
await writeFile(deploymentsFile, `${JSON.stringify(deployments, null, 2)}\n`);
console.log(`EcoRewards en ${address} (chain ${chainId}). Web actualizada.`);
