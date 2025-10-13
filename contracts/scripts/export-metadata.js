const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("📦 Exportando metadata para frontend...");

  // Información del contrato
  const contractAddress = "0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E";
  const networkName = "passetHubTestnet";
  const networkId = 420420422;
  
  // Obtener el contrato desplegado
  const EcoRewards = await hre.ethers.getContractFactory("EcoRewards");
  const ecoRewards = EcoRewards.attach(contractAddress);

  try {
    // Obtener estadísticas actuales
    const stats = await ecoRewards.getStats();
    const bodegas = await ecoRewards.getAllBodegas();
    
    // Metadata del contrato
    const contractMetadata = {
      contractAddress: contractAddress,
      network: {
        name: networkName,
        chainId: networkId,
        rpcUrl: "https://testnet-passet-hub-eth-rpc.polkadot.io",
        explorerUrl: "https://blockscout-passet-hub.parity-testnet.parity.io",
        currency: "PAS",
        currencySymbol: "DOT"
      },
      contractInfo: {
        name: "EcoRewards",
        version: "1.0.0",
        description: "Sistema de incentivos de reciclaje para Lima, Perú",
        author: "EcoRewards Team",
        license: "MIT",
        solidityVersion: "0.8.28"
      },
      deploymentInfo: {
        deployedAt: new Date().toISOString(),
        minStake: "100000000000", // 0.1 DOT equivalent
        totalSupply: stats.totalTokensSupply.toString(),
        totalBodegas: stats.totalBodegas.toString(),
        totalRecords: stats.totalRecords.toString(),
        totalRewards: stats.totalRewards.toString()
      },
      abi: EcoRewards.interface.format("json"),
      functions: {
        // Bodega functions
        registerBodega: {
          name: "registerBodega",
          description: "Registrar una nueva bodega de reciclaje",
          params: ["name (string)"],
          payable: true,
          value: "minStake (0.1 DOT)"
        },
        validateRecycling: {
          name: "validateRecycling", 
          description: "Validar reciclaje y otorgar tokens",
          params: ["user (address)", "materialType (uint8)", "weightKg (uint16)"],
          materialTypes: {
            0: "PlasticPET (10 tokens/kg)",
            1: "PaperCardboard (5 tokens/kg)", 
            2: "Glass (8 tokens/kg)",
            3: "Aluminum (15 tokens/kg)"
          }
        },
        // Reward functions
        addReward: {
          name: "addReward",
          description: "Agregar nueva recompensa (solo owner)",
          params: ["name (string)", "tokenCost (uint32)", "availableQuantity (uint16)"]
        },
        redeemReward: {
          name: "redeemReward",
          description: "Canjear recompensa con tokens",
          params: ["rewardId (uint256)", "quantity (uint16)"]
        },
        // Query functions
        getBalance: {
          name: "getBalance",
          description: "Obtener balance de tokens de una cuenta",
          params: ["account (address)"],
          returns: "uint64"
        },
        getAllBodegas: {
          name: "getAllBodegas",
          description: "Obtener lista de todas las bodegas",
          returns: "address[]"
        },
        getUserRecyclingHistory: {
          name: "getUserRecyclingHistory",
          description: "Obtener historial de reciclaje de un usuario",
          params: ["user (address)"],
          returns: "uint256[]"
        },
        getStats: {
          name: "getStats",
          description: "Obtener estadísticas del sistema",
          returns: "totalBodegas, totalRecords, totalRewards, totalTokensSupply"
        }
      },
      events: {
        BodegaRegistered: "Emitido cuando se registra una nueva bodega",
        RecyclingValidated: "Emitido cuando se valida un reciclaje",
        RewardAdded: "Emitido cuando se agrega una nueva recompensa",
        RewardRedeemed: "Emitido cuando se canjea una recompensa",
        TokensMinted: "Emitido cuando se mintean tokens",
        TokensBurned: "Emitido cuando se queman tokens"
      }
    };

    // Código JavaScript para frontend
    const frontendCode = `
// EcoRewards Contract Integration
// Generated: ${new Date().toISOString()}

const ECOREWARDS_CONFIG = {
  contractAddress: "${contractAddress}",
  network: {
    name: "${networkName}",
    chainId: ${networkId},
    rpcUrl: "https://testnet-passet-hub-eth-rpc.polkadot.io",
    explorerUrl: "https://blockscout-passet-hub.parity-testnet.parity.io"
  }
};

// Material types
const MATERIAL_TYPES = {
  PLASTIC_PET: 0,    // 10 tokens/kg
  PAPER_CARDBOARD: 1, // 5 tokens/kg
  GLASS: 2,          // 8 tokens/kg
  ALUMINUM: 3        // 15 tokens/kg
};

// Contract functions for frontend
class EcoRewardsContract {
  constructor(provider, signer) {
    this.contract = new ethers.Contract(
      ECOREWARDS_CONFIG.contractAddress,
      ${JSON.stringify(contractMetadata.abi, null, 2)},
      signer || provider
    );
  }

  // Bodega functions
  async registerBodega(name, stakeAmount = "0.1") {
    const tx = await this.contract.registerBodega(name, {
      value: ethers.parseEther(stakeAmount)
    });
    return await tx.wait();
  }

  async validateRecycling(userAddress, materialType, weightKg) {
    const tx = await this.contract.validateRecycling(userAddress, materialType, weightKg);
    return await tx.wait();
  }

  // Reward functions
  async addReward(name, tokenCost, availableQuantity) {
    const tx = await this.contract.addReward(name, tokenCost, availableQuantity);
    return await tx.wait();
  }

  async redeemReward(rewardId, quantity) {
    const tx = await this.contract.redeemReward(rewardId, quantity);
    return await tx.wait();
  }

  // Query functions
  async getBalance(account) {
    return await this.contract.getBalance(account);
  }

  async getAllBodegas() {
    return await this.contract.getAllBodegas();
  }

  async getUserRecyclingHistory(user) {
    return await this.contract.getUserRecyclingHistory(user);
  }

  async getStats() {
    return await this.contract.getStats();
  }

  // Event listeners
  onBodegaRegistered(callback) {
    this.contract.on("BodegaRegistered", callback);
  }

  onRecyclingValidated(callback) {
    this.contract.on("RecyclingValidated", callback);
  }

  onRewardAdded(callback) {
    this.contract.on("RewardAdded", callback);
  }

  onRewardRedeemed(callback) {
    this.contract.on("RewardRedeemed", callback);
  }
}

// Usage example
/*
// Initialize contract
const provider = new ethers.JsonRpcProvider(ECOREWARDS_CONFIG.network.rpcUrl);
const signer = new ethers.Wallet(PRIVATE_KEY, provider);
const ecoRewards = new EcoRewardsContract(provider, signer);

// Register bodega
await ecoRewards.registerBodega("Mi Bodega Lima");

// Validate recycling
await ecoRewards.validateRecycling(
  userAddress, 
  MATERIAL_TYPES.PLASTIC_PET, 
  5
);

// Get balance
const balance = await ecoRewards.getBalance(userAddress);
console.log("Balance:", balance.toString());

// Get stats
const stats = await ecoRewards.getStats();
console.log("Stats:", stats);
*/

export { EcoRewardsContract, MATERIAL_TYPES, ECOREWARDS_CONFIG };
`;

    // Crear directorio de exportación
    const exportDir = path.join(__dirname, "..", "frontend-exports");
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }

    // Guardar archivos
    fs.writeFileSync(
      path.join(exportDir, "contract-metadata.json"),
      JSON.stringify(contractMetadata, null, 2)
    );

    fs.writeFileSync(
      path.join(exportDir, "EcoRewardsContract.js"),
      frontendCode
    );

    // Crear archivo de configuración para React/Vue
    const reactConfig = `
// React/Vue configuration for EcoRewards
export const ECOREWARDS_CONFIG = {
  contractAddress: "${contractAddress}",
  network: {
    name: "${networkName}",
    chainId: ${networkId},
    rpcUrl: "https://testnet-passet-hub-eth-rpc.polkadot.io",
    explorerUrl: "https://blockscout-passet-hub.parity-testnet.parity.io"
  }
};

export const MATERIAL_TYPES = {
  PLASTIC_PET: 0,    // 10 tokens/kg
  PAPER_CARDBOARD: 1, // 5 tokens/kg
  GLASS: 2,          // 8 tokens/kg
  ALUMINUM: 3        // 15 tokens/kg
};

export const TOKEN_RATES = {
  [MATERIAL_TYPES.PLASTIC_PET]: 10,
  [MATERIAL_TYPES.PAPER_CARDBOARD]: 5,
  [MATERIAL_TYPES.GLASS]: 8,
  [MATERIAL_TYPES.ALUMINUM]: 15
};
`;

    fs.writeFileSync(
      path.join(exportDir, "config.js"),
      reactConfig
    );

    console.log("✅ Metadata exportada exitosamente!");
    console.log(`📁 Archivos guardados en: ${exportDir}`);
    console.log("📄 Archivos creados:");
    console.log("  - contract-metadata.json (metadata completa)");
    console.log("  - EcoRewardsContract.js (clase JavaScript)");
    console.log("  - config.js (configuración para React/Vue)");
    console.log(`\n🔗 Contrato: ${contractAddress}`);
    console.log(`🌐 Explorer: https://blockscout-passet-hub.parity-testnet.parity.io/address/${contractAddress}`);

  } catch (error) {
    console.error("❌ Error exportando metadata:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
