const hre = require("hardhat");

async function main() {
  console.log("🌱 Iniciando demo de EcoRewards...");

  // Dirección del contrato desplegado
  const contractAddress = "0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E";
  
  // Obtener el contrato desplegado
  const EcoRewards = await hre.ethers.getContractFactory("EcoRewards");
  const ecoRewards = EcoRewards.attach(contractAddress);

  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Usando cuenta:", deployer.address);

  try {
    // Verificar balance antes de empezar
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("💰 Balance disponible:", hre.ethers.formatEther(balance), "DOT");

    // 1. Registrar primera bodega de prueba
    console.log("\n🏪 Registrando primera bodega...");
    const stakeAmount = hre.ethers.parseEther("0.1"); // 0.1 DOT
    console.log("💸 Stake requerido:", hre.ethers.formatEther(stakeAmount), "DOT");
    
    const tx1 = await ecoRewards.registerBodega(
      "Bodega Test Lima",
      { value: stakeAmount }
    );
    await tx1.wait();
    console.log("✅ Bodega registrada: Bodega Test Lima");

    // 2. Validar reciclaje de prueba
    console.log("\n♻️ Validando reciclaje...");
    const tx2 = await ecoRewards.validateRecycling(
      deployer.address, // Usuario
      0, // PlasticPET
      5 // 5kg
    );
    await tx2.wait();
    console.log("✅ Reciclaje validado: 5kg de PlasticPET");

    // 3. Agregar recompensas
    console.log("\n🎁 Agregando recompensas...");
    
    const tx3 = await ecoRewards.addReward(
      "Descuento 10%",
      100, // 100 tokens
      50 // stock
    );
    await tx3.wait();

    const tx4 = await ecoRewards.addReward(
      "Bolsa Reutilizable",
      200, // 200 tokens
      30 // stock
    );
    await tx4.wait();

    const tx5 = await ecoRewards.addReward(
      "Cupón $5",
      500, // 500 tokens
      20 // stock
    );
    await tx5.wait();

    const tx6 = await ecoRewards.addReward(
      "Kit Ecológico",
      1000, // 1000 tokens
      10 // stock
    );
    await tx6.wait();
    console.log("✅ 4 recompensas agregadas");

    // 4. Canjear recompensa
    console.log("\n🛒 Canjeando recompensa...");
    const tx7 = await ecoRewards.redeemReward(1, 1); // Recompensa 1, cantidad 1
    await tx7.wait();
    console.log("✅ Recompensa canjeada: Descuento 10%");

    const tx8 = await ecoRewards.redeemReward(2, 1); // Recompensa 2, cantidad 1
    await tx8.wait();
    console.log("✅ Recompensa canjeada: Bolsa Reutilizable");

    // 5. Mostrar estadísticas
    console.log("\n📊 Estadísticas del sistema:");
    
    const stats = await ecoRewards.getStats();
    console.log(`🏪 Total de bodegas: ${stats.totalBodegas}`);
    console.log(`♻️ Total registros: ${stats.totalRecords}`);
    console.log(`🎁 Total recompensas: ${stats.totalRewards}`);
    console.log(`💰 Total supply: ${stats.totalTokensSupply} tokens`);

    console.log("\n🎉 Demo completado exitosamente!");
    console.log(`🔗 Contrato: ${contractAddress}`);
    console.log(`🌐 Explorer: https://blockscout-passet-hub.parity-testnet.parity.io/address/${contractAddress}`);

  } catch (error) {
    console.error("❌ Error en demo:", error);
    
    // Mostrar más detalles del error
    if (error.reason) {
      console.error("📝 Razón:", error.reason);
    }
    if (error.code) {
      console.error("🔢 Código:", error.code);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });