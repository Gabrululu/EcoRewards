# EcoRewards Frontend

Interfaz de usuario para el sistema de incentivos de reciclaje EcoRewards desplegado en Polkadot Hub TestNet.

## 🚀 Configuración Rápida

### 1. Instalar Dependencias

```bash
cd frontend
npm install
```

### 2. Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:5173

## 🔗 Información del Contrato

- **Dirección**: `0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E`
- **Red**: Polkadot Hub TestNet (Paseo)
- **Explorer**: https://blockscout-passet-hub.parity-testnet.parity.io/address/0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E

## 🎯 Funcionalidades

### Para Usuarios
- ✅ Conectar wallet MetaMask
- ✅ Ver balance de tokens ECO
- ✅ Consultar estadísticas del sistema
- ✅ Ver recompensas disponibles
- ✅ Canjear recompensas con tokens
- ✅ Ver historial de reciclaje

### Para Bodegas
- ✅ Registro de bodegas con stake mínimo (0.1 DOT)
- ✅ Validación de reciclaje
- ✅ Otorgamiento automático de tokens
- ✅ Consulta de estadísticas de bodega

## 🛠️ Tecnologías

- **React 18** - Framework de UI
- **Vite** - Build tool
- **Tailwind CSS** - Estilos
- **Ethers.js** - Interacción con blockchain
- **Lucide React** - Iconos
- **MetaMask** - Wallet integration

## 📱 Vistas Disponibles

### 1. Inicio
- Estadísticas del sistema en tiempo real
- Acciones rápidas
- Actividad reciente

### 2. Reciclar
- Formulario de validación de reciclaje
- Tipos de materiales disponibles
- Cálculo automático de tokens

### 3. Recompensas
- Lista de recompensas disponibles
- Canje con tokens ECO
- Stock disponible

### 4. Bodegas
- Lista de bodegas registradas
- Estado de cada bodega
- Estadísticas por bodega

### 5. Estadísticas
- Estadísticas completas del sistema
- Información del contrato
- Datos en tiempo real

## 🔧 Configuración de Red

La aplicación automáticamente configura Polkadot Hub TestNet en MetaMask:

- **Chain ID**: 420420422
- **RPC URL**: https://testnet-passet-hub-eth-rpc.polkadot.io
- **Explorer**: https://blockscout-passet-hub.parity-testnet.parity.io
- **Moneda**: PAS (DOT)

## 💰 Tipos de Material y Tokens

| Material | Tokens/kg | Descripción |
|----------|-----------|-------------|
| Plástico PET | 10 | Botellas y envases plásticos |
| Papel y Cartón | 5 | Periódicos, revistas, cajas |
| Vidrio | 8 | Botellas y frascos de vidrio |
| Aluminio | 15 | Latas y envases de aluminio |

## 🎁 Recompensas Disponibles

1. **Descuento 10%** - 100 ECO tokens
2. **Bolsa Reutilizable** - 200 ECO tokens
3. **Cupón $5** - 500 ECO tokens
4. **Kit Ecológico** - 1000 ECO tokens

## 🚨 Requisitos

- MetaMask instalado en el navegador
- Cuenta con tokens PAS para transacciones
- Conexión a internet

## 🔄 Flujo de Uso

1. **Conectar Wallet**: Click en "Conectar Wallet"
2. **Agregar Red**: La app automáticamente agrega Polkadot Hub TestNet
3. **Ver Balance**: Se muestra el balance de tokens ECO
4. **Navegar**: Usar el menú lateral para acceder a diferentes secciones
5. **Interactuar**: Realizar acciones según el tipo de usuario

## 🐛 Solución de Problemas

### Error de Conexión
- Verificar que MetaMask esté instalado
- Asegurar que la red Polkadot Hub TestNet esté agregada
- Tener tokens PAS para gas

### Error de Transacción
- Verificar balance suficiente
- Revisar que la bodega esté registrada (para validaciones)
- Comprobar conexión a internet

### Datos No Actualizados
- Refrescar la página
- Reconectar wallet
- Verificar conexión al contrato

## 📊 Estado Actual del Sistema

- **Total Supply**: 999,750 tokens ECO
- **Bodegas Registradas**: 1
- **Registros de Reciclaje**: 1
- **Recompensas Disponibles**: 4
- **Sistema**: Operativo

## 🌐 Recursos Adicionales

- **Faucet**: https://faucet.polkadot.io/?parachain=1111
- **Explorer**: https://blockscout-passet-hub.parity-testnet.parity.io
- **Documentación**: Ver `contracts/frontend-exports/README.md`

## 🚀 Deploy

Para hacer deploy en producción:

```bash
npm run build
```

Los archivos se generarán en la carpeta `dist/` y pueden subirse a cualquier hosting estático como Vercel, Netlify, o GitHub Pages.