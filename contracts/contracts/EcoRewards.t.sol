// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {EcoRewards} from "./EcoRewards.sol";

contract EcoRewardsFuzzTest {
    EcoRewards private eco;

    function setUp() public {
        eco = new EcoRewards(address(this), 0);
        eco.registerBodega("Bodega fuzz");
    }

    function testFuzz_mintMatchesQuoteAndLimit(uint32 grams, uint8 rawMaterial) public {
        EcoRewards.Material material = EcoRewards.Material(rawMaterial % 4);
        address user = address(0xBEEF);
        bool valid = grams > 0 && grams <= eco.DAILY_LIMIT_GRAMS();
        try eco.validateRecycling(user, material, grams) {
            require(valid, "acepto un peso invalido");
            uint256 expected = uint256(grams) * eco.ratePerKg(material) * 1e15;
            require(eco.balanceOf(user) == expected, "saldo incorrecto");
            require(eco.totalSupply() == expected, "emision incorrecta");
        } catch {
            require(!valid, "rechazo un peso valido");
        }
    }

    function testFuzz_dailyLimitIsCumulative(uint32 a, uint32 b) public {
        uint32 limit = eco.DAILY_LIMIT_GRAMS();
        a = 1 + (a % limit);
        b = 1 + (b % limit);
        eco.validateRecycling(address(0xBEEF), EcoRewards.Material.Glass, a);
        bool fits = uint256(a) + b <= limit;
        try eco.validateRecycling(address(0xBEEF), EcoRewards.Material.Glass, b) {
            require(fits, "supero el limite diario");
        } catch {
            require(!fits, "rechazo dentro del limite");
        }
    }
}
