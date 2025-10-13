# 🌱 EcoRewards

> Sistema de incentivos de reciclaje para Lima, Perú, desarrollado con Polkadot Hub TestNet

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Gabrululu/EcoRewards)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🚀 Live Prototype
**URL:** [https://ecorewards.vercel.app](https://ecorewards.vercel.app)

## 🧪 Test Page (Para Jueces)
**URL:** [https://ecorewards.vercel.app/#/test](https://ecorewards.vercel.app/#/test)

La página `/test` permite a los jueces interactuar directamente con el contrato inteligente de forma transparente.

## 🎯 Descripción

EcoRewards es un sistema blockchain que incentiva el reciclaje en Lima, Perú, mediante tokens digitales. Los usuarios reciben tokens ECO por reciclar materiales, que pueden canjear por recompensas reales.

## ✨ Características

- 🏪 **Registro de Bodegas**: Sistema de stake para bodegas de reciclaje
- ♻️ **Validación Automática**: Tokens automáticos por material reciclado
- 🎁 **Sistema de Recompensas**: Canje de tokens por beneficios reales
- 📊 **Transparencia Total**: Todas las transacciones públicas en blockchain
- 🌐 **Interfaz Web**: Aplicación React moderna y responsive
- ⚡ **Transacciones Rápidas**: Optimizado para Polkadot Hub TestNet

## 🛠️ Stack Tecnológico

### Smart Contracts
- **Solidity** ^0.8.28
- **Hardhat** para desarrollo y testing
- **Polkadot Hub TestNet** para deployment
- **Ethers.js** para interacción

### Frontend
- **React** 18 con Vite
- **Tailwind CSS** para estilos
- **Ethers.js** para blockchain
- **MetaMask** para wallet
- **Lucide React** para iconos

## 🚀 Demo en Vivo

**Frontend**: [https://ecorewards.vercel.app](https://ecorewards.vercel.app)

**Contrato**: `0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E`  
**Explorer**: [Ver en Polkadot Hub TestNet](https://blockscout-passet-hub.parity-testnet.parity.io/address/0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E)

## 📦 Instalación Local

### Prerrequisitos
- Node.js 18+
- MetaMask instalado
- Tokens PAS del [faucet](https://faucet.polkadot.io/?parachain=1111)

### 1. Clonar Repositorio
```bash
git clone https://github.com/tu-usuario/EcoRewards.git
cd EcoRewards
```

### 2. Instalar Dependencias

**Smart Contracts:**
```bash
cd contracts
npm install
npx hardhat compile
npx hardhat test
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### 3. Configurar Variables de Entorno
```bash
# contracts/.env
PRIVATE_KEY=tu_clave_privada_sin_0x
```

## 🎮 Uso del Sistema

### Para Usuarios
1. Conectar MetaMask
2. Ver balance de tokens ECO
3. Consultar recompensas disponibles
4. Canjear tokens por recompensas

### Para Bodegas
1. Registrar bodega con stake mínimo (0.1 DOT)
2. Validar reciclaje de usuarios
3. Otorgar tokens automáticamente
4. Consultar estadísticas

## 📊 Sistema de Tokens

| Material | Tokens/kg | Descripción |
|----------|-----------|-------------|
| 🥤 Plástico PET | 10 | Botellas y envases plásticos |
| 📰 Papel y Cartón | 5 | Periódicos, revistas, cajas |
| 🍾 Vidrio | 8 | Botellas y frascos de vidrio |
| 🥫 Aluminio | 15 | Latas y envases de aluminio |

## 🎁 Recompensas Disponibles

1. **Descuento 10%** - 100 ECO tokens
2. **Bolsa Reutilizable** - 200 ECO tokens
3. **Cupón $5** - 500 ECO tokens
4. **Kit Ecológico** - 1000 ECO tokens
5. **Eco Kit Premium** - 1500 ECO tokens

## 🚀 Deployment

### Smart Contract
```bash
cd contracts
npx hardhat ignition deploy ./ignition/modules/EcoRewards.ts --network passetHubTestnet
```

### Frontend en Vercel
```bash
# Opción 1: Deploy automático desde GitHub
# Conectar repositorio a Vercel

# Opción 2: Deploy manual
cd frontend
npm run build
npx vercel --prod
```

## 📁 Estructura del Proyecto

```
EcoRewards/
├── contracts/                 # Smart contracts
│   ├── contracts/
│   │   └── EcoRewards.sol     # Contrato principal
│   ├── test/                  # Tests unitarios
│   ├── scripts/               # Scripts de deployment
│   └── frontend-exports/      # Archivos para frontend
├── frontend/                  # Aplicación React
│   ├── src/
│   │   ├── App.jsx           # Componente principal
│   │   └── utils/
│   │       └── polkadot.js   # Conexión blockchain
│   └── public/               # Assets estáticos
├── DEMO_GUIDE.md             # Guía de demo
└── README.md                 # Este archivo
```

## 🧪 Testing

```bash
# Tests de contratos
cd contracts
npx hardhat test

# Tests de frontend
cd frontend
npm run test
```

## 📈 Estado Actual

- ✅ Contrato desplegado y funcional
- ✅ Frontend con transacciones reales
- ✅ Sistema de recompensas operativo
- ✅ Interfaz responsive y moderna
- ✅ Documentación completa

## 🤝 Contribuciones

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Distribuido bajo la Licencia MIT. Ver `LICENSE` para más información.

## 👥 Equipo

- **Desarrollo**: EcoRewards Team
- **Blockchain**: Polkadot Hub TestNet
- **Frontend**: React + Tailwind CSS

## 📞 Contacto

- **Proyecto**: [EcoRewards](https://github.com/tu-usuario/EcoRewards)
- **Demo**: [https://ecorewards.vercel.app](https://ecorewards.vercel.app)
- **Issues**: [GitHub Issues](https://github.com/tu-usuario/EcoRewards/issues)

## 🙏 Agradecimientos

- Polkadot Hub TestNet por la infraestructura blockchain
- MetaMask por la integración de wallet
- Vercel por el hosting del frontend
- Comunidad de desarrolladores blockchain

---

**¡Hagamos de Lima una ciudad más sostenible! 🌱♻️**