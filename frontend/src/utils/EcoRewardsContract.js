// EcoRewards Contract Integration
// Generated: 2024-12-19T20:30:00.000Z

const ECOREWARDS_CONFIG = {
  contractAddress: "0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E",
  network: {
    name: "passetHubTestnet",
    chainId: 420420422,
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

// Token rates per material type
const TOKEN_RATES = {
  [MATERIAL_TYPES.PLASTIC_PET]: 10,
  [MATERIAL_TYPES.PAPER_CARDBOARD]: 5,
  [MATERIAL_TYPES.GLASS]: 8,
  [MATERIAL_TYPES.ALUMINUM]: 15,
};

// Contract functions for frontend
class EcoRewardsContract {
  constructor(provider, signer) {
    this.contract = new ethers.Contract(
      ECOREWARDS_CONFIG.contractAddress,
      [
        "function registerBodega(string memory _name) external payable",
        "function validateRecycling(address _user, uint8 _materialType, uint16 _weightKg) external",
        "function addReward(string memory _name, uint32 _tokenCost, uint16 _availableQuantity) external",
        "function redeemReward(uint256 _rewardId, uint16 _quantity) external",
        "function getBalance(address _account) external view returns (uint64)",
        "function getAllBodegas() external view returns (address[] memory)",
        "function getUserRecyclingHistory(address _user) external view returns (uint256[] memory)",
        "function getStats() external view returns (uint256 totalBodegas, uint256 totalRecords, uint256 totalRewards, uint64 totalTokensSupply)",
        "event BodegaRegistered(address indexed bodega, string name, uint64 stake)",
        "event RecyclingValidated(uint256 indexed recordId, address indexed bodega, uint16 weight, uint8 material)",
        "event RewardAdded(uint256 indexed rewardId, string name, uint32 cost)",
        "event RewardRedeemed(address indexed bodega, uint256 indexed rewardId, uint16 quantity)",
        "event TokensMinted(address indexed to, uint64 amount)",
        "event TokensBurned(address indexed from, uint64 amount)"
      ],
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

export { EcoRewardsContract, MATERIAL_TYPES, TOKEN_RATES, ECOREWARDS_CONFIG };
