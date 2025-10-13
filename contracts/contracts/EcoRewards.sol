// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title EcoRewards
 * @dev Sistema de incentivos de reciclaje ultra-optimizado para Polkadot Hub TestNet
 * @author EcoRewards Team
 */
contract EcoRewards {
    
    // ============ STRUCTS ============
    
    struct Bodega {
        address owner;
        string name;
        bool isActive;
        uint32 totalValidations;
        uint64 tokensEarned;
        uint64 stake;
    }
    
    struct RecyclingRecord {
        address user;
        address bodega;
        uint8 materialType; // 0=PlasticPET, 1=PaperCardboard, 2=Glass, 3=Aluminum
        uint16 weightKg;
        uint32 tokensAwarded;
        uint32 timestamp;
    }
    
    struct Reward {
        string name;
        uint32 tokenCost;
        uint16 availableQuantity;
        bool isActive;
    }
    
    // ============ STATE VARIABLES ============
    
    address public owner;
    uint64 public minStake;
    uint64 public totalSupply;
    
    mapping(address => uint64) public balances;
    mapping(address => Bodega) public bodegas;
    mapping(uint256 => RecyclingRecord) public recyclingRecords;
    mapping(uint256 => Reward) public rewards;
    
    address[] public bodegaAddresses;
    uint256 public recordCounter;
    uint256 public rewardCounter;
    
    // ============ EVENTS ============
    
    event BodegaRegistered(address indexed bodega, string name, uint64 stake);
    event RecyclingValidated(uint256 indexed recordId, address indexed bodega, uint16 weight, uint8 material);
    event RewardAdded(uint256 indexed rewardId, string name, uint32 cost);
    event RewardRedeemed(address indexed bodega, uint256 indexed rewardId, uint16 quantity);
    event TokensMinted(address indexed to, uint64 amount);
    event TokensBurned(address indexed from, uint64 amount);
    
    // ============ ERRORS ============
    
    error InsufficientStake();
    error BodegaAlreadyRegistered();
    error InsufficientBalance();
    error InvalidWeight();
    error InvalidQuantity();
    error OnlyOwner();
    error OnlyBodega();
    
    // ============ MODIFIERS ============
    
    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }
    
    modifier onlyBodega() {
        if (!bodegas[msg.sender].isActive) revert OnlyBodega();
        _;
    }
    
    // ============ CONSTRUCTOR ============
    
    constructor(uint64 _minStake) {
        owner = msg.sender;
        minStake = _minStake;
        totalSupply = 1000000; // 1M tokens iniciales
        balances[owner] = totalSupply;
    }
    
    // ============ BODEGA FUNCTIONS ============
    
    function registerBodega(string memory _name) external payable {
        if (msg.value < minStake) revert InsufficientStake();
        if (bodegas[msg.sender].owner != address(0)) revert BodegaAlreadyRegistered();
        
        bodegas[msg.sender] = Bodega({
            owner: msg.sender,
            name: _name,
            isActive: true,
            totalValidations: 0,
            tokensEarned: 0,
            stake: uint64(msg.value)
        });
        
        bodegaAddresses.push(msg.sender);
        emit BodegaRegistered(msg.sender, _name, uint64(msg.value));
    }
    
    // ============ RECYCLING FUNCTIONS ============
    
    function validateRecycling(
        address _user,
        uint8 _materialType,
        uint16 _weightKg
    ) external onlyBodega {
        if (_weightKg == 0) revert InvalidWeight();
        
        recordCounter++;
        uint32 tokensAwarded = calculateReward(_materialType, _weightKg);
        
        recyclingRecords[recordCounter] = RecyclingRecord({
            user: _user,
            bodega: msg.sender,
            materialType: _materialType,
            weightKg: _weightKg,
            tokensAwarded: tokensAwarded,
            timestamp: uint32(block.timestamp)
        });
        
        // Actualizar estadísticas
        bodegas[msg.sender].totalValidations++;
        bodegas[msg.sender].tokensEarned += tokensAwarded;
        
        // Mint tokens al usuario
        _mint(_user, uint64(tokensAwarded));
        
        emit RecyclingValidated(recordCounter, msg.sender, _weightKg, _materialType);
    }
    
    // ============ REWARD FUNCTIONS ============
    
    function addReward(
        string memory _name,
        uint32 _tokenCost,
        uint16 _availableQuantity
    ) external onlyOwner {
        rewardCounter++;
        rewards[rewardCounter] = Reward({
            name: _name,
            tokenCost: _tokenCost,
            availableQuantity: _availableQuantity,
            isActive: true
        });
        
        emit RewardAdded(rewardCounter, _name, _tokenCost);
    }
    
    function redeemReward(uint256 _rewardId, uint16 _quantity) external {
        Reward storage reward = rewards[_rewardId];
        if (!reward.isActive) revert InvalidQuantity();
        if (reward.availableQuantity < _quantity) revert InvalidQuantity();
        if (balances[msg.sender] < reward.tokenCost * _quantity) revert InsufficientBalance();
        
        // Quemar tokens
        _burn(msg.sender, reward.tokenCost * _quantity);
        
        // Reducir stock
        reward.availableQuantity -= _quantity;
        
        emit RewardRedeemed(msg.sender, _rewardId, _quantity);
    }
    
    // ============ QUERY FUNCTIONS ============
    
    function getBalance(address _account) external view returns (uint64) {
        return balances[_account];
    }
    
    function getAllBodegas() external view returns (address[] memory) {
        return bodegaAddresses;
    }
    
    function getUserRecyclingHistory(address _user) external view returns (uint256[] memory) {
        uint256[] memory userRecords = new uint256[](recordCounter);
        uint256 count = 0;
        
        for (uint256 i = 1; i <= recordCounter; i++) {
            if (recyclingRecords[i].user == _user) {
                userRecords[count] = i;
                count++;
            }
        }
        
        // Crear array del tamaño correcto
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = userRecords[i];
        }
        
        return result;
    }
    
    function getStats() external view returns (
        uint256 totalBodegas,
        uint256 totalRecords,
        uint256 totalRewards,
        uint64 totalTokensSupply
    ) {
        return (bodegaAddresses.length, recordCounter, rewardCounter, totalSupply);
    }
    
    // ============ INTERNAL FUNCTIONS ============
    
    function calculateReward(uint8 _materialType, uint16 _weightKg) internal pure returns (uint32) {
        uint32 baseReward = uint32(_weightKg) * 10; // 10 tokens por kg base
        
        if (_materialType == 3) { // Aluminum
            return baseReward * 15 / 10; // 15 tokens/kg
        } else if (_materialType == 2) { // Glass
            return baseReward * 8 / 10; // 8 tokens/kg
        } else if (_materialType == 0) { // PlasticPET
            return baseReward; // 10 tokens/kg
        } else { // PaperCardboard
            return baseReward * 5 / 10; // 5 tokens/kg
        }
    }
    
    function _mint(address to, uint64 amount) internal {
        balances[to] += amount;
        totalSupply += amount;
        emit TokensMinted(to, amount);
    }
    
    function _burn(address from, uint64 amount) internal {
        if (balances[from] < amount) revert InsufficientBalance();
        balances[from] -= amount;
        totalSupply -= amount;
        emit TokensBurned(from, amount);
    }
}