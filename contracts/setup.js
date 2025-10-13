#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando EcoRewards para deployment...\n');

// Crear archivo .env si no existe
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  const envContent = `# Variables de entorno para EcoRewards
# IMPORTANTE: Reemplaza con tu clave privada real (sin 0x)
PRIVATE_KEY=your_private_key_here

# Opcional: Para reportes de gas
REPORT_GAS=true
`;
  
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Archivo .env creado');
} else {
  console.log('ℹ️  Archivo .env ya existe');
}

console.log('\n📋 Próximos pasos:');
console.log('1. Edita el archivo .env y agrega tu PRIVATE_KEY');
console.log('2. Obtén tokens PAS del faucet: https://faucet.polkadot.io/?parachain=1111');
console.log('3. Ejecuta: npm run compile');
console.log('4. Ejecuta: npm run test');
console.log('5. Ejecuta: npm run deploy');
console.log('\n🔗 Enlaces útiles:');
console.log('- Faucet: https://faucet.polkadot.io/?parachain=1111');
console.log('- Explorer: https://blockscout-passet-hub.parity-testnet.parity.io');
console.log('- RPC: https://testnet-passet-hub-eth-rpc.polkadot.io');
console.log('\n⚠️  IMPORTANTE: Nunca compartas tu clave privada!');
