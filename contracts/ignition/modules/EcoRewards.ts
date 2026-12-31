import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { parseEther } from "viem";

export default buildModule("EcoRewardsModule", (m) => {
  // El RPC Ethereum de Polkadot Hub expone PAS con 18 decimales.
  const minStake = m.getParameter("minStake", parseEther("0.1"));
  const ecoRewards = m.contract("EcoRewards", [m.getAccount(0), minStake]);
  return { ecoRewards };
});
