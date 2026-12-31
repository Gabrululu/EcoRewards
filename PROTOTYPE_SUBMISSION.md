> **Documento histórico.** Es la entrega del prototipo de 2025 y se conserva sin cambios. Sus enlaces, su red, su contrato, la página `/test` y sus datos de demostración ya no sirven. Para el proyecto actual, ver el [README](README.md).

# 🚀 EcoRewards - Prototype Submission

## 📋 Información del Prototipo

### 🎯 Core Function: Validar Reciclaje y Emitir Tokens
**La función más importante:** Un usuario puede validar reciclaje y recibir tokens ECO automáticamente.

### 🔗 Live Prototype
**URL:** [https://ecorewards.vercel.app](https://ecorewards.vercel.app)

### 🧪 Test Page
**URL:** [https://ecorewards.vercel.app/#/test](https://ecorewards.vercel.app/#/test)

La página `/test` incluye:
- ✅ Estado de conexión de wallet (mostrando Polkadot Hub TestNet)
- ✅ Dirección del contrato inteligente con enlace al block explorer
- ✅ Botón principal para ejecutar `validateRecycling`
- ✅ Display de resultados on-chain después de la transacción
- ✅ Hash de transacción resultante

### 📖 Project Hub
**URL:** [https://github.com/Gabrululu/EcoRewards](https://github.com/Gabrululu/EcoRewards)

## 🎬 3-Minute Video Pitch
**Video URL:** [Enlace al video de demostración]

### Happy Path Demo:
1. **Conectar Wallet** - Usuario conecta MetaMask a Polkadot Hub TestNet
2. **Navegar a Test Page** - Accede a `/test` para interfaz transparente
3. **Ejecutar Función Principal** - Hace clic en "Validar Reciclaje y Emitir Tokens"
4. **Ver Resultado On-Chain** - Transacción exitosa con hash visible
5. **Verificar Estado Actualizado** - Estadísticas del sistema se actualizan

## 🔧 Technical Details

### 📍 Network Information
- **Red:** Polkadot Hub TestNet (Paseo)
- **Chain ID:** 420420422
- **RPC:** https://testnet-passet-hub-eth-rpc.polkadot.io
- **Explorer:** https://blockscout-passet-hub.parity-testnet.parity.io
- **Currency:** PAS (Paseo)

### 📄 Smart Contract
- **Dirección:** `0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E`
- **Explorer:** [Ver contrato](https://blockscout-passet-hub.parity-testnet.parity.io/address/0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E)
- **Función Principal:** `validateRecycling(address user, uint8 materialType, uint16 weightKg)`

### 🎯 Core Function Flow
1. **Input:** Usuario, tipo de material, peso en kg
2. **Process:** Contrato valida y calcula tokens basado en material
3. **Output:** Tokens ECO emitidos al usuario + registro on-chain

### 💰 Token Rates
- **PlasticPET:** 10 tokens/kg
- **PaperCardboard:** 5 tokens/kg  
- **Glass:** 8 tokens/kg
- **Aluminum:** 15 tokens/kg

## 🧪 How to Test

### Prerequisites
1. **MetaMask** instalado
2. **PAS tokens** del [faucet](https://faucet.polkadot.io/?parachain=1111)
3. **Red Polkadot Hub TestNet** agregada a MetaMask

### Test Steps
1. **Visitar:** https://ecorewards.vercel.app/#/test
2. **Conectar Wallet** - MetaMask se conecta automáticamente
3. **Verificar Red** - Debe mostrar "Polkadot Hub TestNet"
4. **Ejecutar Test** - Hacer clic en "Validar Reciclaje y Emitir Tokens"
5. **Confirmar Transacción** - Aprobar en MetaMask
6. **Ver Resultado** - Hash de transacción y estado actualizado

### Expected Results
- ✅ Transacción exitosa en block explorer
- ✅ Tokens ECO emitidos al usuario
- ✅ Estadísticas del sistema actualizadas
- ✅ Registro de reciclaje creado on-chain

## 📊 Demo Data
El contrato ya tiene datos de demostración:
- **3 bodegas registradas**
- **10+ registros de reciclaje**
- **5 recompensas disponibles**
- **Tokens emitidos a usuarios de prueba**

## 🎯 Success Criteria Met
- ✅ **Core function works:** `validateRecycling` ejecuta exitosamente
- ✅ **On-chain verification:** Transacciones visibles en block explorer
- ✅ **Transparent interface:** Test page muestra todo el proceso
- ✅ **End-to-end flow:** Usuario puede completar acción principal
- ✅ **Real blockchain:** Funciona en Polkadot Hub TestNet

## 🚀 Next Steps
Este prototipo demuestra la viabilidad técnica del sistema de incentivos de reciclaje. El siguiente paso sería expandir a una aplicación completa con más funcionalidades y mejor UX.

---

**Built with:** React, Vite, Tailwind CSS, Ethers.js, Solidity, Hardhat
**Deployed on:** Vercel (Frontend) + Polkadot Hub TestNet (Smart Contract)
**Team:** EcoRewards Development Team
