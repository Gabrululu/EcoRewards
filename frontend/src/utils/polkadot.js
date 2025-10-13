import { ethers } from 'ethers';

// Datos del contrato EcoRewards desplegado
export const CONTRACT_ADDRESS = '0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E';
export const NETWORK_CONFIG = {
  chainId: 420420422,
  chainName: "Polkadot Hub TestNet",
  rpcUrl: "https://testnet-passet-hub-eth-rpc.polkadot.io",
  explorerUrl: "https://blockscout-passet-hub.parity-testnet.parity.io",
  currency: "PAS",
  currencySymbol: "DOT"
};

// ABI del contrato EcoRewards
export const CONTRACT_ABI = [
  "function registerBodega(string memory _name) external payable",
  "function validateRecycling(address _user, uint8 _materialType, uint16 _weightKg) external",
  "function addReward(string memory _name, uint32 _tokenCost, uint16 _availableQuantity) external",
  "function redeemReward(uint256 _rewardId, uint16 _quantity) external",
  "function getBalance(address _account) external view returns (uint64)",
  "function getAllBodegas() external view returns (address[] memory)",
  "function getUserRecyclingHistory(address _user) external view returns (uint256[] memory)",
  "function getStats() external view returns (uint256 totalBodegas, uint256 totalRecords, uint256 totalRewards, uint64 totalTokensSupply)",
  "function bodegas(address) external view returns (address owner, string memory name, bool isActive, uint32 totalValidations, uint64 tokensEarned, uint64 stake)",
  "function recyclingRecords(uint256) external view returns (address user, address bodega, uint8 materialType, uint16 weightKg, uint32 tokensAwarded, uint32 timestamp)",
  "function rewards(uint256) external view returns (string memory name, uint32 tokenCost, uint16 availableQuantity, bool isActive)",
  "event BodegaRegistered(address indexed bodega, string name, uint64 stake)",
  "event RecyclingValidated(uint256 indexed recordId, address indexed bodega, uint16 weight, uint8 material)",
  "event RewardAdded(uint256 indexed rewardId, string name, uint32 cost)",
  "event RewardRedeemed(address indexed bodega, uint256 indexed rewardId, uint16 quantity)",
  "event TokensMinted(address indexed to, uint64 amount)",
  "event TokensBurned(address indexed from, uint64 amount)"
];

// Material types
export const MATERIAL_TYPES = {
  PLASTIC_PET: 0,    // 10 tokens/kg
  PAPER_CARDBOARD: 1, // 5 tokens/kg
  GLASS: 2,          // 8 tokens/kg
  ALUMINUM: 3        // 15 tokens/kg
};

export const MATERIAL_NAMES = {
  [MATERIAL_TYPES.PLASTIC_PET]: "Plástico PET",
  [MATERIAL_TYPES.PAPER_CARDBOARD]: "Papel y Cartón",
  [MATERIAL_TYPES.GLASS]: "Vidrio",
  [MATERIAL_TYPES.ALUMINUM]: "Aluminio"
};

export const TOKEN_RATES = {
  [MATERIAL_TYPES.PLASTIC_PET]: 10,
  [MATERIAL_TYPES.PAPER_CARDBOARD]: 5,
  [MATERIAL_TYPES.GLASS]: 8,
  [MATERIAL_TYPES.ALUMINUM]: 15
};

let provider = null;
let contract = null;

// Inicializar conexión
export async function initProvider() {
  if (provider) return provider;
  
  provider = new ethers.JsonRpcProvider(NETWORK_CONFIG.rpcUrl);
  contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
  
  return provider;
}

// Conectar wallet (MetaMask)
export async function connectWallet() {
  if (typeof window.ethereum !== 'undefined') {
    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      return {
        address: accounts[0],
        provider,
        signer
      };
    } catch (error) {
      throw new Error('Error conectando MetaMask: ' + error.message);
    }
  } else {
    throw new Error('MetaMask no está instalado');
  }
}

// Obtener balance de tokens ECO
export async function getBalance(accountAddress) {
  await initProvider();
  
  try {
    const balance = await contract.getBalance(accountAddress);
    return Number(balance);
  } catch (error) {
    console.error('Error obteniendo balance:', error);
    return 0;
  }
}

// Obtener estadísticas del sistema
export async function getStats() {
  await initProvider();
  
  try {
    const stats = await contract.getStats();
    return {
      totalBodegas: Number(stats.totalBodegas),
      totalRecords: Number(stats.totalRecords),
      totalRewards: Number(stats.totalRewards),
      totalTokensSupply: Number(stats.totalTokensSupply)
    };
  } catch (error) {
    console.error('Error obteniendo stats:', error);
    return {
      totalBodegas: 0,
      totalRecords: 0,
      totalRewards: 0,
      totalTokensSupply: 0
    };
  }
}

// Registrar bodega
export async function registerBodega(signer, name, stakeAmount = "0.1") {
  await initProvider();
  
  const contractWithSigner = contract.connect(signer);
  
  try {
    const tx = await contractWithSigner.registerBodega(name, {
      value: ethers.parseEther(stakeAmount)
    });
    
    const receipt = await tx.wait();
    return { success: true, txHash: receipt.hash };
  } catch (error) {
    console.error('Error registrando bodega:', error);
    throw error;
  }
}

// Validar reciclaje (solo bodegas)
export async function validateRecycling(signer, userAddress, materialType, weightKg) {
  await initProvider();
  
  const contractWithSigner = contract.connect(signer);
  
  try {
    const tx = await contractWithSigner.validateRecycling(userAddress, materialType, weightKg);
    const receipt = await tx.wait();
    return { success: true, txHash: receipt.hash };
  } catch (error) {
    console.error('Error validando reciclaje:', error);
    throw error;
  }
}

// Agregar recompensa (solo owner)
export async function addReward(signer, name, tokenCost, availableQuantity) {
  await initProvider();
  
  const contractWithSigner = contract.connect(signer);
  
  try {
    const tx = await contractWithSigner.addReward(name, tokenCost, availableQuantity);
    const receipt = await tx.wait();
    return { success: true, txHash: receipt.hash };
  } catch (error) {
    console.error('Error agregando recompensa:', error);
    throw error;
  }
}

// Canjear recompensa
export async function redeemReward(signer, rewardId, quantity) {
  await initProvider();
  
  const contractWithSigner = contract.connect(signer);
  
  try {
    const tx = await contractWithSigner.redeemReward(rewardId, quantity);
    const receipt = await tx.wait();
    return { success: true, txHash: receipt.hash };
  } catch (error) {
    console.error('Error canjeando recompensa:', error);
    throw error;
  }
}

// Obtener todas las bodegas
export async function getAllBodegas() {
  await initProvider();
  
  try {
    const bodegas = await contract.getAllBodegas();
    return bodegas;
  } catch (error) {
    console.error('Error obteniendo bodegas:', error);
    return [];
  }
}

// Obtener información de una bodega
export async function getBodegaInfo(bodegaAddress) {
  await initProvider();
  
  try {
    const bodegaInfo = await contract.bodegas(bodegaAddress);
    return {
      owner: bodegaInfo.owner,
      name: bodegaInfo.name,
      isActive: bodegaInfo.isActive,
      totalValidations: Number(bodegaInfo.totalValidations),
      tokensEarned: Number(bodegaInfo.tokensEarned),
      stake: Number(bodegaInfo.stake)
    };
  } catch (error) {
    console.error('Error obteniendo info de bodega:', error);
    return null;
  }
}

// Obtener historial de reciclaje de un usuario
export async function getUserRecyclingHistory(userAddress) {
  await initProvider();
  
  try {
    const recordIds = await contract.getUserRecyclingHistory(userAddress);
    const records = [];
    
    for (const recordId of recordIds) {
      const record = await contract.recyclingRecords(recordId);
      records.push({
        id: Number(recordId),
        user: record.user,
        bodega: record.bodega,
        materialType: Number(record.materialType),
        weightKg: Number(record.weightKg),
        tokensAwarded: Number(record.tokensAwarded),
        timestamp: Number(record.timestamp)
      });
    }
    
    return records;
  } catch (error) {
    console.error('Error obteniendo historial:', error);
    return [];
  }
}

// Configurar red en MetaMask
export async function addNetworkToMetaMask() {
  if (typeof window.ethereum !== 'undefined') {
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: `0x${NETWORK_CONFIG.chainId.toString(16)}`,
          chainName: NETWORK_CONFIG.chainName,
          rpcUrls: [NETWORK_CONFIG.rpcUrl],
          blockExplorerUrls: [NETWORK_CONFIG.explorerUrl],
          nativeCurrency: {
            name: NETWORK_CONFIG.currency,
            symbol: NETWORK_CONFIG.currencySymbol,
            decimals: 18
          }
        }]
      });
      return true;
    } catch (error) {
      console.error('Error agregando red:', error);
      return false;
    }
  }
  return false;
}