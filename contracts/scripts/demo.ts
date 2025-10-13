import { ethers } from "hardhat";

async function main() {
  console.log("🌱 Iniciando demo de EcoRewards...\n");

  // Obtener el contrato desplegado
  const EcoRewards = await ethers.getContractFactory("EcoRewards");
  const contractAddress = process.env.CONTRACT_ADDRESS;
  
  if (!contractAddress) {
    console.error("❌ CONTRACT_ADDRESS no está definido en .env");
    process.exit(1);
  }

  const ecoRewards = EcoRewards.attach(contractAddress);
  console.log(`📄 Contrato conectado: ${contractAddress}\n`);

  // Obtener cuentas
  const [owner, bodega1, bodega2, bodega3, user1, user2, user3, user4] = await ethers.getSigners();
  
  const minStake = ethers.parseEther("0.1");

  console.log("🏪 Registrando bodegas...");
  
  // Registrar 3 bodegas
  await ecoRewards.connect(bodega1).registerBodega(
    "Bodega La Estrella",
    "Av. Arequipa 1234, Miraflores",
    { value: minStake }
  );
  console.log("✅ Bodega 1 registrada: La Estrella");

  await ecoRewards.connect(bodega2).registerBodega(
    "Bodega Mi Barrio",
    "Jr. Lima 456, San Isidro",
    { value: minStake }
  );
  console.log("✅ Bodega 2 registrada: Mi Barrio");

  await ecoRewards.connect(bodega3).registerBodega(
    "Bodega El Progreso",
    "Av. Colonial 789, Pueblo Libre",
    { value: minStake }
  );
  console.log("✅ Bodega 3 registrada: El Progreso");

  console.log("\n♻️  Validando reciclajes...");

  // Validar 10 reciclajes
  const validations = [
    { bodega: bodega1, user: user1, material: 0, weight: 5 }, // PlasticPET
    { bodega: bodega1, user: user2, material: 1, weight: 8 }, // PaperCardboard
    { bodega: bodega2, user: user1, material: 2, weight: 3 }, // Glass
    { bodega: bodega2, user: user3, material: 0, weight: 10 }, // PlasticPET
    { bodega: bodega3, user: user2, material: 3, weight: 2 }, // Aluminum
    { bodega: bodega1, user: user4, material: 1, weight: 7 }, // PaperCardboard
    { bodega: bodega3, user: user3, material: 2, weight: 4 }, // Glass
    { bodega: bodega2, user: user4, material: 0, weight: 6 }, // PlasticPET
    { bodega: bodega1, user: user1, material: 1, weight: 12 }, // PaperCardboard
    { bodega: bodega3, user: user2, material: 3, weight: 3 }, // Aluminum
  ];

  for (let i = 0; i < validations.length; i++) {
    const { bodega, user, material, weight } = validations[i];
    await ecoRewards.connect(bodega).validateRecycling(user.address, material, weight);
    console.log(`✅ Reciclaje ${i + 1}: ${weight}kg de material ${material} por ${user.address.slice(0, 6)}...`);
  }

  console.log("\n🎁 Agregando recompensas...");

  // Agregar 4 recompensas
  const rewards = [
    { name: "S/. 5 Descuento", description: "Vale por 5 soles en productos", cost: 50, quantity: 45 },
    { name: "S/. 10 Descuento", description: "Vale por 10 soles en productos", cost: 100, quantity: 28 },
    { name: "Producto Gratis", description: "Un producto de hasta S/. 15", cost: 150, quantity: 12 },
    { name: "Delivery Gratis", description: "Envío gratis en tu próxima compra", cost: 75, quantity: 35 },
  ];

  for (let i = 0; i < rewards.length; i++) {
    const { name, description, cost, quantity } = rewards[i];
    await ecoRewards.connect(owner).addReward(name, description, cost, quantity);
    console.log(`✅ Recompensa ${i + 1}: ${name}`);
  }

  console.log("\n🔄 Realizando canjes...");

  // Realizar 2 canjes
  await ecoRewards.connect(user1).redeemReward(0);
  console.log("✅ User1 canjeó: S/. 5 Descuento");

  await ecoRewards.connect(user3).redeemReward(1);
  console.log("✅ User3 canjeó: S/. 10 Descuento");

  console.log("\n📊 Estadísticas finales:");
  const stats = await ecoRewards.getStats();
  console.log(`- Total Supply: ${stats[0]} tokens`);
  console.log(`- Registros: ${stats[1]} reciclajes`);
  console.log(`- Kg Reciclados: ${stats[2]} kg`);
  console.log(`- Bodegas: ${stats[3]} activas`);

  console.log("\n🎉 Demo completado exitosamente!");
  console.log(`\n🔗 Contrato: ${contractAddress}`);
  console.log("🔗 Explorer: https://blockscout-passet-hub.parity-testnet.parity.io");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error en demo:", error);
    process.exit(1);
  });
