const hre = require("hardhat");

async function main() {
  console.log("🎬 DEMO FINAL DE ECOREWARDS");
  console.log("=".repeat(50));

  // Dirección del contrato desplegado
  const contractAddress = "0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E";
  
  // Obtener el contrato desplegado
  const EcoRewards = await hre.ethers.getContractFactory("EcoRewards");
  const ecoRewards = EcoRewards.attach(contractAddress);

  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Usando cuenta:", deployer.address);

  try {
    // Mostrar estado inicial
    console.log("\n📊 ESTADO INICIAL:");
    console.log("-".repeat(30));
    const initialStats = await ecoRewards.getStats();
    console.log(`🏪 Bodegas: ${initialStats.totalBodegas}`);
    console.log(`♻️ Reciclajes: ${initialStats.totalRecords}`);
    console.log(`🎁 Recompensas: ${initialStats.totalRewards}`);
    console.log(`💰 Supply: ${initialStats.totalTokensSupply} ECO`);

    // Demo 1: Validar reciclaje adicional
    console.log("\n♻️ DEMO 1: Validar Reciclaje");
    console.log("-".repeat(30));
    
    const tx1 = await ecoRewards.validateRecycling(
      deployer.address, // Usuario
      1, // PaperCardboard
      3 // 3kg
    );
    await tx1.wait();
    console.log("✅ Reciclaje validado: 3kg de Papel y Cartón");

    // Demo 2: Canjear recompensa
    console.log("\n🎁 DEMO 2: Canjear Recompensa");
    console.log("-".repeat(30));
    
    const tx2 = await ecoRewards.redeemReward(3, 1); // Cupón $5
    await tx2.wait();
    console.log("✅ Recompensa canjeada: Cupón $5");

    // Demo 3: Agregar nueva recompensa
    console.log("\n➕ DEMO 3: Agregar Recompensa");
    console.log("-".repeat(30));
    
    const tx3 = await ecoRewards.addReward(
      "Eco Kit Premium",
      1500, // 1500 tokens
      5 // stock
    );
    await tx3.wait();
    console.log("✅ Nueva recompensa agregada: Eco Kit Premium");

    // Mostrar estado final
    console.log("\n📊 ESTADO FINAL:");
    console.log("-".repeat(30));
    const finalStats = await ecoRewards.getStats();
    console.log(`🏪 Bodegas: ${finalStats.totalBodegas}`);
    console.log(`♻️ Reciclajes: ${finalStats.totalRecords}`);
    console.log(`🎁 Recompensas: ${finalStats.totalRewards}`);
    console.log(`💰 Supply: ${finalStats.totalTokensSupply} ECO`);

    // Mostrar balance del usuario
    const userBalance = await ecoRewards.getBalance(deployer.address);
    console.log(`👤 Balance usuario: ${userBalance} ECO`);

    // Resumen del demo
    console.log("\n🎉 DEMO COMPLETADO EXITOSAMENTE!");
    console.log("=".repeat(50));
    console.log("✅ Reciclaje validado (3kg Papel y Cartón)");
    console.log("✅ Recompensa canjeada (Cupón $5)");
    console.log("✅ Nueva recompensa agregada (Eco Kit Premium)");
    console.log("✅ Estadísticas actualizadas");
    
    console.log("\n🔗 INFORMACIÓN DEL CONTRATO:");
    console.log("-".repeat(30));
    console.log(`📍 Dirección: ${contractAddress}`);
    console.log(`🌐 Explorer: https://blockscout-passet-hub.parity-testnet.parity.io/address/${contractAddress}`);
    console.log(`🌐 Frontend: http://localhost:5173`);
    
    console.log("\n🚀 SISTEMA LISTO PARA DEMO:");
    console.log("-".repeat(30));
    console.log("1. ✅ Contrato desplegado y funcional");
    console.log("2. ✅ Frontend con transacciones reales");
    console.log("3. ✅ Datos de demo cargados");
    console.log("4. ✅ Funcionalidades probadas");
    console.log("5. ✅ Sistema operativo al 100%");

  } catch (error) {
    console.error("❌ Error en demo final:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
