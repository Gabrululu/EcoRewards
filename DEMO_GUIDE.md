# 🎬 Guía de Demo - EcoRewards

## 📋 Resumen del Proyecto

**EcoRewards** es un sistema de incentivos de reciclaje desplegado en Polkadot Hub TestNet que permite:

- 🏪 Registro de bodegas de reciclaje
- ♻️ Validación de reciclaje con tokens automáticos
- 🎁 Sistema de recompensas canjeables
- 📊 Estadísticas en tiempo real
- 🌐 Interfaz web completa

## 🔗 Información del Contrato

- **Dirección**: `0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E`
- **Red**: Polkadot Hub TestNet (Paseo)
- **Explorer**: https://blockscout-passet-hub.parity-testnet.parity.io/address/0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E
- **Frontend**: http://localhost:5173

## 🚀 Preparación del Demo

### 1. Ejecutar Demo Final (Opcional)
```bash
cd contracts
npx hardhat run scripts/demo-final.js --network passetHubTestnet
```

### 2. Iniciar Frontend
```bash
cd frontend
npm run dev
```

### 3. Configurar MetaMask
- Instalar MetaMask
- Agregar red Polkadot Hub TestNet (se agrega automáticamente)
- Obtener tokens PAS del faucet: https://faucet.polkadot.io/?parachain=1111

## 🎯 Flujo de Demo (5 minutos)

### Paso 1: Landing Page (30 seg)
- Mostrar interfaz principal
- Explicar el sistema de incentivos
- Mostrar estadísticas en tiempo real

### Paso 2: Conectar Wallet (30 seg)
- Click en "Conectar Wallet"
- Mostrar MetaMask conectado
- Ver balance de tokens ECO

### Paso 3: Validar Reciclaje (90 seg)
- Ir a pestaña "Reciclar"
- Ingresar datos:
  - Usuario: `0x3B0eB4BD67d7243a4DBe684e9c922D9c3919AFbf`
  - Material: PlasticPET
  - Peso: 5 kg
- Click "Validar y Emitir Tokens"
- Autorizar transacción en MetaMask
- Ver confirmación de éxito

### Paso 4: Canjear Recompensa (60 seg)
- Ir a pestaña "Recompensas"
- Seleccionar "Descuento 10%" (100 ECO)
- Click "Canjear"
- Autorizar transacción
- Ver confirmación de éxito

### Paso 5: Ver Estadísticas (30 seg)
- Ir a pestaña "Estadísticas"
- Mostrar datos actualizados
- Explicar impacto del sistema

## 📊 Datos del Sistema

### Estado Actual
- **Total Supply**: 999,750 tokens ECO
- **Bodegas Registradas**: 1
- **Registros de Reciclaje**: 2+
- **Recompensas Disponibles**: 5
- **Sistema**: Operativo al 100%

### Tipos de Material
| Material | Tokens/kg | Descripción |
|----------|-----------|-------------|
| Plástico PET | 10 | Botellas y envases plásticos |
| Papel y Cartón | 5 | Periódicos, revistas, cajas |
| Vidrio | 8 | Botellas y frascos de vidrio |
| Aluminio | 15 | Latas y envases de aluminio |

### Recompensas Disponibles
1. **Descuento 10%** - 100 ECO tokens
2. **Bolsa Reutilizable** - 200 ECO tokens
3. **Cupón $5** - 500 ECO tokens
4. **Kit Ecológico** - 1000 ECO tokens
5. **Eco Kit Premium** - 1500 ECO tokens

## 🎥 Script de Presentación

### Introducción (1 min)
"EcoRewards es un sistema de incentivos de reciclaje desarrollado para Lima, Perú, que utiliza blockchain para crear un ecosistema sostenible y transparente."

### Demostración (3 min)
"Vamos a ver cómo funciona el sistema completo..."

### Impacto (1 min)
"Este sistema puede transformar la gestión de residuos en Lima, incentivando el reciclaje y creando un mercado circular de tokens."

## 🔧 Funcionalidades Técnicas

### Smart Contract
- ✅ Registro de bodegas con stake mínimo
- ✅ Validación de reciclaje con tokens automáticos
- ✅ Sistema de recompensas
- ✅ Consultas de estadísticas
- ✅ Eventos en tiempo real

### Frontend
- ✅ Conexión a MetaMask
- ✅ Transacciones reales
- ✅ Interfaz responsive
- ✅ Datos en tiempo real
- ✅ Manejo de errores

### Blockchain
- ✅ Polkadot Hub TestNet
- ✅ EVM compatible
- ✅ Gas optimizado
- ✅ Transacciones rápidas

## 🚨 Puntos Clave del Demo

1. **Transacciones Reales**: Todo funciona con blockchain real
2. **Interfaz Intuitiva**: Fácil de usar para cualquier usuario
3. **Datos en Tiempo Real**: Estadísticas actualizadas instantáneamente
4. **Escalabilidad**: Sistema preparado para miles de usuarios
5. **Transparencia**: Todas las transacciones son públicas

## 🎯 Resultado Esperado

Al final del demo, el público debe entender:
- ✅ Cómo funciona el sistema de incentivos
- ✅ La facilidad de uso para usuarios
- ✅ La transparencia del blockchain
- ✅ El potencial de impacto en Lima
- ✅ La viabilidad técnica del proyecto

## 📈 Métricas de Éxito

- ✅ Demo ejecutado sin errores
- ✅ Transacciones confirmadas en blockchain
- ✅ Interfaz responsive y funcional
- ✅ Datos actualizados en tiempo real
- ✅ Sistema operativo al 100%

## 🚀 Próximos Pasos

1. **Fase 2**: Desarrollo de funcionalidades avanzadas
2. **Fase 3**: Integración con dispositivos IoT
3. **Fase 4**: Despliegue en mainnet
4. **Fase 5**: Expansión a otras ciudades

---

**¡El sistema EcoRewards está listo para demostrar su potencial!** 🎉
