import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { getAddress, parseEther } from "viem";

const { viem, networkHelpers } = await network.create();
const [owner, bodega, user] = await viem.getWalletClients();
const STAKE = parseEther("0.1");
const DAY = 86_400;
const [PET, PAPER, GLASS, ALU] = [0, 1, 2, 3];

async function deployed() {
  const eco = await viem.deployContract("EcoRewards", [owner.account.address, STAKE]);
  return { eco };
}
async function withBodega() {
  const { eco } = await deployed();
  await eco.write.registerBodega(["Bodega Lince"], { account: bodega.account, value: STAKE });
  return { eco };
}
const load = networkHelpers.loadFixture;
const as = (w: typeof owner) => ({ account: w.account });
const paying = (w: typeof owner, value: bigint) => ({ account: w.account, value });
const reverts = viem.assertions.revertWithCustomError;
const revertsWith = viem.assertions.revertWithCustomErrorWithArgs;

describe("despliegue", () => {
  it("nace sin emisión inicial y con el owner indicado", async () => {
    const { eco } = await load(deployed);
    assert.equal(await eco.read.totalSupply(), 0n);
    assert.equal(await eco.read.owner(), getAddress(owner.account.address));
    assert.equal(await eco.read.symbol(), "ECO");
  });
});

describe("bodegas", () => {
  it("registra y guarda depósitos mayores a 18.4 PAS sin truncarlos", async () => {
    const { eco } = await load(deployed);
    const value = parseEther("25");
    await eco.write.registerBodega(["Grande"], paying(bodega, value));
    const [registered, data] = await eco.read.getBodega([bodega.account.address]);
    assert.equal(registered, true);
    assert.equal(data.stake, value);
  });

  it("rechaza depósito bajo, nombre inválido y registro duplicado", async () => {
    const { eco } = await load(withBodega);
    await reverts(eco.write.registerBodega(["X"], paying(user, STAKE - 1n)), eco, "InsufficientStake");
    await reverts(eco.write.registerBodega([""], paying(user, STAKE)), eco, "InvalidName");
    await reverts(eco.write.registerBodega(["a".repeat(65)], paying(user, STAKE)), eco, "InvalidName");
    await reverts(eco.write.registerBodega(["Otra"], paying(bodega, STAKE)), eco, "AlreadyRegistered");
  });

  it("devuelve el depósito al salir, pero no antes de 7 días de la última validación", async () => {
    const { eco } = await load(withBodega);
    await eco.write.validateRecycling([user.account.address, PET, 1000], as(bodega));
    await reverts(eco.write.exitBodega(as(bodega)), eco, "ExitTooEarly");
    await networkHelpers.time.increase(7 * DAY);
    await viem.assertions.balancesHaveChanged(eco.write.exitBodega(as(bodega)), [
      { address: eco.address, amount: -STAKE },
      { address: bodega.account.address, amount: STAKE },
    ]);
    assert.equal((await eco.read.getBodegas([0n, 10n])).length, 0);
    await reverts(eco.write.exitBodega(as(bodega)), eco, "NotABodega");
  });

  it("suspendida no valida ni retira; rehabilitada sí", async () => {
    const { eco } = await load(withBodega);
    const target = bodega.account.address;
    await reverts(eco.write.setBodegaSuspended([target, true], as(user)), eco, "OwnableUnauthorizedAccount");
    await eco.write.setBodegaSuspended([target, true]);
    await reverts(eco.write.validateRecycling([user.account.address, PET, 1], as(bodega)), eco, "BodegaSuspended");
    await reverts(eco.write.exitBodega(as(bodega)), eco, "BodegaSuspended");
    await eco.write.setBodegaSuspended([target, false]);
    await eco.write.exitBodega(as(bodega));
  });
});

describe("validación", () => {
  it("emite ECO exactos según material y gramos", async () => {
    const { eco } = await load(withBodega);
    const to = user.account.address;
    for (const [m, g] of [[PET, 1500], [PAPER, 1000], [GLASS, 250], [ALU, 100]] as const)
      await eco.write.validateRecycling([to, m, g], as(bodega));
    // 15 + 5 + 2 + 1.5
    assert.equal(await eco.read.balanceOf([to]), parseEther("23.5"));
    const [bodegas, records, , supply, grams] = await eco.read.getStats();
    assert.deepEqual([bodegas, records, supply], [1n, 4n, parseEther("23.5")]);
    assert.deepEqual([...grams], [1500n, 1000n, 250n, 100n]);
  });

  it("rechaza no registrados, autovalidación, peso cero y material inexistente", async () => {
    const { eco } = await load(withBodega);
    const to = user.account.address;
    await reverts(eco.write.validateRecycling([to, PET, 1], as(user)), eco, "NotABodega");
    await reverts(eco.write.validateRecycling([bodega.account.address, PET, 1], as(bodega)), eco, "SelfValidation");
    await reverts(eco.write.validateRecycling([to, PET, 0], as(bodega)), eco, "InvalidWeight");
    await assert.rejects(eco.write.validateRecycling([to, 4, 1], as(bodega)));
  });

  it("aplica el límite diario y lo reinicia al día siguiente", async () => {
    const { eco } = await load(withBodega);
    const to = user.account.address;
    await eco.write.validateRecycling([to, PET, 499_000], as(bodega));
    await revertsWith(eco.write.validateRecycling([to, PET, 1_001], as(bodega)), eco, "DailyLimitExceeded", [1000n]);
    await networkHelpers.time.increase(DAY);
    await eco.write.validateRecycling([to, PET, 500_000], as(bodega));
  });

  it("pagina el historial del más reciente al más antiguo", async () => {
    const { eco } = await load(withBodega);
    const to = user.account.address;
    for (const g of [1, 2, 3]) await eco.write.validateRecycling([to, GLASS, g], as(bodega));
    const grams = async (o: bigint, l: bigint) => (await eco.read.getUserRecords([to, o, l])).map((r) => r.grams);
    assert.deepEqual(await grams(0n, 2n), [3, 2]);
    assert.deepEqual(await grams(2n, 2n), [1]);
    assert.deepEqual(await grams(3n, 2n), []);
    assert.equal(await eco.read.userRecordCount([to]), 3n);
  });
});

describe("premios", () => {
  async function withReward() {
    const { eco } = await withBodega();
    await eco.write.validateRecycling([user.account.address, PET, 10_000], as(bodega));
    await eco.write.addReward(["Bolsa", parseEther("40"), 2]);
    return { eco };
  }

  it("quema ECO y descuenta stock al canjear", async () => {
    const { eco } = await load(withReward);
    await eco.write.redeemReward([0n, 2, parseEther("80")], as(user));
    assert.equal(await eco.read.balanceOf([user.account.address]), parseEther("20"));
    assert.equal(await eco.read.totalSupply(), parseEther("20"));
    assert.equal((await eco.read.getRewards())[0].stock, 0);
    await reverts(eco.write.redeemReward([0n, 1, parseEther("40")], as(user)), eco, "RewardUnavailable");
  });

  it("rechaza cantidad cero, premio inexistente, inactivo, saldo bajo y precio cambiado", async () => {
    const { eco } = await load(withReward);
    const max = parseEther("1000");
    await reverts(eco.write.redeemReward([0n, 0, max], as(user)), eco, "InvalidQuantity");
    await reverts(eco.write.redeemReward([9n, 1, max], as(user)), eco, "UnknownReward");
    await eco.write.updateReward([0n, parseEther("41"), 5, true]);
    await reverts(eco.write.redeemReward([0n, 1, parseEther("40")], as(user)), eco, "CostAboveMaximum");
    await eco.write.updateReward([0n, parseEther("101"), 5, true]);
    await reverts(eco.write.redeemReward([0n, 1, max], as(user)), eco, "ERC20InsufficientBalance");
    await eco.write.updateReward([0n, parseEther("40"), 5, false]);
    await reverts(eco.write.redeemReward([0n, 1, max], as(user)), eco, "RewardUnavailable");
  });

  it("solo el owner administra premios", async () => {
    const { eco } = await load(withReward);
    await reverts(eco.write.addReward(["X", 1n, 1], as(user)), eco, "OwnableUnauthorizedAccount");
    await reverts(eco.write.updateReward([0n, 1n, 1, true], as(user)), eco, "OwnableUnauthorizedAccount");
    await reverts(eco.write.addReward(["X", 0n, 1]), eco, "InvalidCost");
  });
});
