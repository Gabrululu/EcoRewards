import { expect } from "chai";
import { ethers } from "hardhat";
import { EcoRewards } from "../typechain-types";

describe("EcoRewards", function () {
  let ecoRewards: EcoRewards;
  let owner: any;
  let bodega: any;
  let user: any;
  let minStake: bigint;

  beforeEach(async function () {
    [owner, bodega, user] = await ethers.getSigners();
    minStake = ethers.parseEther("0.1"); // 0.1 PAS equivalent

    const EcoRewards = await ethers.getContractFactory("EcoRewards");
    ecoRewards = await EcoRewards.deploy(minStake);
    await ecoRewards.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await ecoRewards.owner()).to.equal(owner.address);
    });

    it("Should set the right min stake", async function () {
      expect(await ecoRewards.minStake()).to.equal(minStake);
    });

    it("Should initialize with 1M total supply", async function () {
      expect(await ecoRewards.totalSupply()).to.equal(1000000);
    });
  });

  describe("Bodega Registration", function () {
    it("Should register a bodega with correct stake", async function () {
      const name = "Bodega Test Lima";

      await expect(
        ecoRewards.connect(bodega).registerBodega(name, {
          value: minStake
        })
      )
        .to.emit(ecoRewards, "BodegaRegistered")
        .withArgs(bodega.address, name, minStake);

      const bodegaInfo = await ecoRewards.bodegas(bodega.address);
      expect(bodegaInfo.owner).to.equal(bodega.address);
      expect(bodegaInfo.name).to.equal(name);
      expect(bodegaInfo.isActive).to.be.true;
      expect(bodegaInfo.stake).to.equal(minStake);
    });

    it("Should reject registration with insufficient stake", async function () {
      const name = "Bodega Test Lima";

      await expect(
        ecoRewards.connect(bodega).registerBodega(name, {
          value: ethers.parseEther("0.05") // Less than min stake
        })
      ).to.be.revertedWithCustomError(ecoRewards, "InsufficientStake");
    });

    it("Should reject duplicate registration", async function () {
      const name = "Bodega Test Lima";

      // First registration
      await ecoRewards.connect(bodega).registerBodega(name, {
        value: minStake
      });

      // Second registration should fail
      await expect(
        ecoRewards.connect(bodega).registerBodega(name, {
          value: minStake
        })
      ).to.be.revertedWithCustomError(ecoRewards, "BodegaAlreadyRegistered");
    });
  });

  describe("Recycling Validation", function () {
    beforeEach(async function () {
      // Register bodega first
      await ecoRewards.connect(bodega).registerBodega("Bodega Test Lima", {
        value: minStake
      });
    });

    it("Should validate recycling and award tokens correctly", async function () {
      const materialType = 0; // PlasticPET
      const weightKg = 5;

      const initialBalance = await ecoRewards.getBalance(user.address);
      
      await expect(
        ecoRewards.connect(bodega).validateRecycling(user.address, materialType, weightKg)
      )
        .to.emit(ecoRewards, "RecyclingValidated")
        .withArgs(1, bodega.address, weightKg, materialType);

      const finalBalance = await ecoRewards.getBalance(user.address);
      const rewardAmount = finalBalance - initialBalance;
      
      // For PlasticPET, reward is 10 tokens per kg = 50 tokens for 5kg
      expect(rewardAmount).to.equal(50);
    });

    it("Should reject validation from non-bodega", async function () {
      const materialType = 0; // PlasticPET
      const weightKg = 5;

      await expect(
        ecoRewards.connect(user).validateRecycling(user.address, materialType, weightKg)
      ).to.be.revertedWithCustomError(ecoRewards, "OnlyBodega");
    });

    it("Should reject invalid weight", async function () {
      const materialType = 0; // PlasticPET
      const weightKg = 0;

      await expect(
        ecoRewards.connect(bodega).validateRecycling(user.address, materialType, weightKg)
      ).to.be.revertedWithCustomError(ecoRewards, "InvalidWeight");
    });

    it("Should update statistics correctly", async function () {
      const materialType = 0; // PlasticPET
      const weightKg = 5;

      await ecoRewards.connect(bodega).validateRecycling(user.address, materialType, weightKg);

      const bodegaInfo = await ecoRewards.bodegas(bodega.address);
      expect(bodegaInfo.totalValidations).to.equal(1);
      expect(bodegaInfo.tokensEarned).to.equal(50);
    });
  });

  describe("Rewards System", function () {
    beforeEach(async function () {
      // Register bodega and give tokens
      await ecoRewards.connect(bodega).registerBodega("Bodega Test Lima", {
        value: minStake
      });
      
      await ecoRewards.connect(bodega).validateRecycling(user.address, 0, 10); // 100 tokens
    });

    it("Should add reward correctly", async function () {
      const name = "Descuento 10%";
      const tokenCost = 100;
      const availableQuantity = 50;

      await expect(
        ecoRewards.addReward(name, tokenCost, availableQuantity)
      )
        .to.emit(ecoRewards, "RewardAdded")
        .withArgs(1, name, tokenCost);

      const reward = await ecoRewards.rewards(1);
      expect(reward.name).to.equal(name);
      expect(reward.tokenCost).to.equal(tokenCost);
      expect(reward.availableQuantity).to.equal(availableQuantity);
      expect(reward.isActive).to.be.true;
    });

    it("Should redeem reward correctly", async function () {
      // Add reward first
      await ecoRewards.addReward("Test Reward", 50, 10);
      
      const initialBalance = await ecoRewards.getBalance(user.address);
      
      await expect(
        ecoRewards.connect(user).redeemReward(1, 1)
      )
        .to.emit(ecoRewards, "RewardRedeemed")
        .withArgs(user.address, 1, 1);

      const finalBalance = await ecoRewards.getBalance(user.address);
      expect(finalBalance).to.equal(initialBalance - BigInt(50));
    });

    it("Should reject redemption with insufficient balance", async function () {
      // Add expensive reward
      await ecoRewards.addReward("Expensive Reward", 1000, 10);
      
      await expect(
        ecoRewards.connect(user).redeemReward(1, 1)
      ).to.be.revertedWithCustomError(ecoRewards, "InsufficientBalance");
    });
  });

  describe("Query Functions", function () {
    beforeEach(async function () {
      // Register bodega and validate recycling
      await ecoRewards.connect(bodega).registerBodega("Bodega Test Lima", {
        value: minStake
      });
      
      await ecoRewards.connect(bodega).validateRecycling(user.address, 0, 5);
    });

    it("Should return correct balance", async function () {
      const balance = await ecoRewards.getBalance(user.address);
      expect(balance).to.equal(50); // 5kg * 10 tokens/kg
    });

    it("Should return all bodegas", async function () {
      const bodegas = await ecoRewards.getAllBodegas();
      expect(bodegas.length).to.equal(1);
      expect(bodegas[0]).to.equal(bodega.address);
    });

    it("Should return user recycling history", async function () {
      const history = await ecoRewards.getUserRecyclingHistory(user.address);
      expect(history.length).to.equal(1);
      expect(history[0]).to.equal(1);
    });

    it("Should return correct stats", async function () {
      const stats = await ecoRewards.getStats();
      expect(stats.totalBodegas).to.equal(1);
      expect(stats.totalRecords).to.equal(1);
      expect(stats.totalRewards).to.equal(0);
      expect(stats.totalTokensSupply).to.equal(1000050); // 1M initial + 50 from recycling
    });
  });
});