import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const EcoRewardsModule = buildModule("EcoRewardsModule", (m) => {
  // Constructor parameter: minStake = 100000000000 (0.1 DOT equivalent in PAS)
  const minStake = m.getParameter("minStake", 100000000000);
  
  const ecoRewards = m.contract("EcoRewards", [minStake]);

  return { ecoRewards };
});

export default EcoRewardsModule;