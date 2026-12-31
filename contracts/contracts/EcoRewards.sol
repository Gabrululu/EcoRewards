// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Ownable, Ownable2Step} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Address} from "@openzeppelin/contracts/utils/Address.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {EnumerableSet} from "@openzeppelin/contracts/utils/structs/EnumerableSet.sol";

/// @title EcoRewards
/// @notice Las bodegas pesan material reciclable y emiten ECO a quien lo entrega. ECO se quema al canjear premios.
/// @dev Los pesos se guardan en gramos. ECO es un ERC-20 de 18 decimales sin emisión inicial.
contract EcoRewards is ERC20, Ownable2Step, ReentrancyGuard {
    using EnumerableSet for EnumerableSet.AddressSet;

    enum Material {
        PlasticPET,
        PaperCardboard,
        Glass,
        Aluminum
    }

    struct Bodega {
        string name;
        uint256 stake;
        uint256 ecoIssued;
        uint64 lastValidationAt;
        uint32 validations;
        uint32 day;
        uint32 gramsToday;
        bool suspended;
    }

    struct BodegaView {
        address account;
        Bodega data;
    }

    struct Record {
        address user;
        uint64 timestamp;
        Material material;
        address bodega;
        uint32 grams;
    }

    struct Reward {
        string name;
        uint256 cost;
        uint32 stock;
        bool active;
    }

    /// @notice Máximo que una bodega puede validar por día UTC. Acota el daño de una bodega deshonesta.
    uint32 public constant DAILY_LIMIT_GRAMS = 500_000;
    /// @notice Espera entre la última validación y el retiro del depósito, para que el owner pueda reaccionar.
    uint256 public constant EXIT_DELAY = 7 days;
    uint256 private constant MAX_NAME_BYTES = 64;

    uint256 public immutable minStake;

    mapping(address => Bodega) private _bodegas;
    EnumerableSet.AddressSet private _bodegaSet;
    Record[] private _records;
    mapping(address => uint256[]) private _userRecords;
    Reward[] private _rewards;
    uint256[4] private _gramsByMaterial;

    event BodegaRegistered(address indexed bodega, string name, uint256 stake);
    event BodegaExited(address indexed bodega, uint256 stakeReturned);
    event BodegaSuspensionChanged(address indexed bodega, bool suspended);
    event RecyclingValidated(
        uint256 indexed recordId, address indexed bodega, address indexed user, Material material, uint32 grams, uint256 eco
    );
    event RewardSet(uint256 indexed rewardId, string name, uint256 cost, uint32 stock, bool active);
    event RewardRedeemed(address indexed user, uint256 indexed rewardId, uint32 quantity, uint256 cost);

    error InsufficientStake();
    error InvalidName();
    error AlreadyRegistered();
    error NotABodega();
    error BodegaSuspended();
    error SelfValidation();
    error InvalidWeight();
    error DailyLimitExceeded(uint256 availableGrams);
    error ExitTooEarly(uint256 availableAt);
    error UnknownReward();
    error RewardUnavailable();
    error InvalidQuantity();
    error InvalidCost();
    error CostAboveMaximum(uint256 cost);

    constructor(address initialOwner, uint256 minStake_) ERC20("EcoRewards", "ECO") Ownable(initialOwner) {
        minStake = minStake_;
    }

    // ---------------------------------------------------------------- bodegas

    function registerBodega(string calldata name_) external payable {
        if (msg.value < minStake) revert InsufficientStake();
        _checkName(name_);
        if (!_bodegaSet.add(msg.sender)) revert AlreadyRegistered();

        Bodega storage b = _bodegas[msg.sender];
        b.name = name_;
        b.stake = msg.value;
        emit BodegaRegistered(msg.sender, name_, msg.value);
    }

    /// @notice Da de baja a la bodega y devuelve su depósito.
    function exitBodega() external nonReentrant {
        Bodega storage b = _activeBodega(msg.sender);
        if (b.lastValidationAt != 0) {
            uint256 availableAt = b.lastValidationAt + EXIT_DELAY;
            if (block.timestamp < availableAt) revert ExitTooEarly(availableAt);
        }

        uint256 stake = b.stake;
        delete _bodegas[msg.sender];
        _bodegaSet.remove(msg.sender);
        emit BodegaExited(msg.sender, stake);
        Address.sendValue(payable(msg.sender), stake);
    }

    /// @notice Una bodega suspendida no puede validar ni retirar su depósito hasta ser rehabilitada.
    function setBodegaSuspended(address bodega, bool suspended) external onlyOwner {
        if (!_bodegaSet.contains(bodega)) revert NotABodega();
        _bodegas[bodega].suspended = suspended;
        emit BodegaSuspensionChanged(bodega, suspended);
    }

    // -------------------------------------------------------------- reciclaje

    function validateRecycling(address user, Material material, uint32 grams) external returns (uint256 recordId) {
        Bodega storage b = _activeBodega(msg.sender);
        if (user == msg.sender) revert SelfValidation();
        if (grams == 0) revert InvalidWeight();

        uint32 today = uint32(block.timestamp / 1 days);
        if (b.day != today) {
            b.day = today;
            b.gramsToday = 0;
        }
        uint256 available = DAILY_LIMIT_GRAMS - b.gramsToday;
        if (grams > available) revert DailyLimitExceeded(available);

        uint256 eco = quote(material, grams);
        b.gramsToday += grams;
        b.validations++;
        b.lastValidationAt = uint64(block.timestamp);
        b.ecoIssued += eco;
        _gramsByMaterial[uint8(material)] += grams;

        recordId = _records.length;
        _records.push(Record(user, uint64(block.timestamp), material, msg.sender, grams));
        _userRecords[user].push(recordId);

        _mint(user, eco);
        emit RecyclingValidated(recordId, msg.sender, user, material, grams, eco);
    }

    /// @notice ECO enteros por kilogramo.
    function ratePerKg(Material material) public pure returns (uint256) {
        if (material == Material.Aluminum) return 15;
        if (material == Material.PlasticPET) return 10;
        if (material == Material.Glass) return 8;
        return 5;
    }

    function quote(Material material, uint32 grams) public pure returns (uint256) {
        // rate * 1e18 / 1000 g = rate * 1e15 por gramo, sin redondeo.
        return uint256(grams) * ratePerKg(material) * 1e15;
    }

    // ---------------------------------------------------------------- premios

    function addReward(string calldata name_, uint256 cost, uint32 stock) external onlyOwner returns (uint256 rewardId) {
        _checkName(name_);
        if (cost == 0) revert InvalidCost();
        rewardId = _rewards.length;
        _rewards.push(Reward(name_, cost, stock, true));
        emit RewardSet(rewardId, name_, cost, stock, true);
    }

    function updateReward(uint256 rewardId, uint256 cost, uint32 stock, bool active) external onlyOwner {
        if (rewardId >= _rewards.length) revert UnknownReward();
        if (cost == 0) revert InvalidCost();
        Reward storage r = _rewards[rewardId];
        r.cost = cost;
        r.stock = stock;
        r.active = active;
        emit RewardSet(rewardId, r.name, cost, stock, active);
    }

    /// @param maxCost Total máximo aceptado, por si el precio cambia antes de confirmarse la transacción.
    function redeemReward(uint256 rewardId, uint32 quantity, uint256 maxCost) external {
        if (rewardId >= _rewards.length) revert UnknownReward();
        if (quantity == 0) revert InvalidQuantity();
        Reward storage r = _rewards[rewardId];
        if (!r.active || r.stock < quantity) revert RewardUnavailable();
        uint256 cost = r.cost * quantity;
        if (cost > maxCost) revert CostAboveMaximum(cost);

        r.stock -= quantity;
        _burn(msg.sender, cost);
        emit RewardRedeemed(msg.sender, rewardId, quantity, cost);
    }

    // -------------------------------------------------------------- consultas

    function getBodega(address account) external view returns (bool registered, Bodega memory data) {
        return (_bodegaSet.contains(account), _bodegas[account]);
    }

    function getBodegas(uint256 offset, uint256 limit) external view returns (BodegaView[] memory page) {
        (uint256 start, uint256 size) = _page(_bodegaSet.length(), offset, limit);
        page = new BodegaView[](size);
        for (uint256 i; i < size; i++) {
            address account = _bodegaSet.at(start + i);
            page[i] = BodegaView(account, _bodegas[account]);
        }
    }

    function getRewards() external view returns (Reward[] memory) {
        return _rewards;
    }

    /// @notice Entregas de una persona, de la más reciente a la más antigua.
    function getUserRecords(address user, uint256 offset, uint256 limit) external view returns (Record[] memory page) {
        uint256[] storage ids = _userRecords[user];
        (uint256 start, uint256 size) = _page(ids.length, offset, limit);
        page = new Record[](size);
        for (uint256 i; i < size; i++) {
            page[i] = _records[ids[ids.length - 1 - start - i]];
        }
    }

    function userRecordCount(address user) external view returns (uint256) {
        return _userRecords[user].length;
    }

    function getStats()
        external
        view
        returns (uint256 bodegas, uint256 records, uint256 rewards, uint256 ecoSupply, uint256[4] memory gramsByMaterial)
    {
        return (_bodegaSet.length(), _records.length, _rewards.length, totalSupply(), _gramsByMaterial);
    }

    // --------------------------------------------------------------- internas

    function _activeBodega(address account) private view returns (Bodega storage b) {
        if (!_bodegaSet.contains(account)) revert NotABodega();
        b = _bodegas[account];
        if (b.suspended) revert BodegaSuspended();
    }

    function _checkName(string calldata name_) private pure {
        uint256 length = bytes(name_).length;
        if (length == 0 || length > MAX_NAME_BYTES) revert InvalidName();
    }

    function _page(uint256 total, uint256 offset, uint256 limit) private pure returns (uint256 start, uint256 size) {
        if (offset >= total) return (0, 0);
        uint256 left = total - offset;
        return (offset, left < limit ? left : limit);
    }
}
