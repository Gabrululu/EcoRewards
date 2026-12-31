**Español** | [English](README.en.md)

![EcoRewards: recicla en una bodega de tu ciudad y gana ECO](frontend/public/og.png)

# EcoRewards

**[Abrir la demo](https://eco-rewards-demo.vercel.app)**

EcoRewards premia a quien recicla. Llevas botellas, latas, cartón o vidrio a una bodega de tu ciudad, la bodega lo pesa y recibes tokens ECO en tu wallet. Luego los cambias por premios.

Cada entrega queda registrada en un contrato en Polkadot Hub, así que cualquiera puede revisar cuánto se recicló, quién lo validó y cuántos ECO se emitieron.

> **Estado:** prototipo en una red de pruebas. ECO no tiene valor en dinero, los premios son de ejemplo y el contrato no tiene auditoría. Nació en 2025 en Latin Hack, de NerdConf, y se rehízo por completo en diciembre de 2026.

## Cómo funciona

1. **La bodega se registra** y deja un depósito de 0.1 PAS, la moneda de la red de pruebas.
2. **La persona lleva su reciclaje** y comparte la dirección de su wallet.
3. **La bodega pesa y valida.** El contrato calcula los ECO y los envía al instante.
4. **La persona canjea** sus ECO por un premio. Esos ECO se queman.

| Material | ECO por kg | Contenedor |
|---|---|---|
| Aluminio | 15 | Amarillo |
| Plástico PET | 10 | Blanco |
| Vidrio | 8 | Plomo |
| Papel y cartón | 5 | Azul |

Los colores siguen la norma técnica peruana NTP 900.058. En la calle pueden variar según la ciudad.

Catálogo de ejemplo: 10 % de descuento en bodega (100 ECO), bolsa reutilizable (200), cupón de compra (500) y kit ecológico (1000).

## Pruébalo

Abre <https://eco-rewards-demo.vercel.app>. Puedes ver tarifas, premios y totales sin wallet. Para registrar una bodega, validar o canjear necesitas una wallet compatible con Ethereum, como MetaMask, y PAS gratis del [faucet](https://faucet.polkadot.io/).

La [guía de demo](DEMO_GUIDE.md) recorre todo el flujo paso a paso.

### En tu computadora

Necesitas [Node](https://nodejs.org/) 22.13 o superior y [pnpm](https://pnpm.io/installation) 10.

```bash
git clone https://github.com/Gabrululu/EcoRewards.git
cd EcoRewards
pnpm install
pnpm dev
```

Abre <http://localhost:5174> en español o <http://localhost:5174/en/> en inglés. También usa el contrato de la red de pruebas.

## Contrato y red

| | |
|---|---|
| Contrato | [`0x417829014b5Cdb8d9A77fafebd59c572F4A2Bbc6`](https://blockscout-testnet.polkadot.io/address/0x417829014b5Cdb8d9A77fafebd59c572F4A2Bbc6) |
| Red | Polkadot Hub TestNet |
| Chain ID | `420420417` |
| RPC | `https://eth-rpc-testnet.polkadot.io` |
| Moneda | PAS, 18 decimales |
| Exploradores | [Blockscout](https://blockscout-testnet.polkadot.io) o, si no responde, [Routescan](https://polkadot.testnet.routescan.io) |

La versión de 2025 usaba Passet Hub (`420420422`), una red que ya no existe. Su contrato no se migró.

## Qué garantiza y qué no

**El contrato garantiza que:**

- No hay ECO creados de antemano: solo se emiten al validar una entrega.
- Una bodega no puede validarse a sí misma ni pasar de 500 kg por día (UTC).
- El depósito vuelve a la bodega cuando se retira, 7 días después de su última validación, salvo que esté suspendida.

**Todavía depende de la confianza:**

- El contrato cree el peso que declara la bodega. El límite diario y la suspensión reducen el abuso, no lo impiden.
- Una sola cuenta administradora maneja los premios y puede suspender bodegas. Una bodega suspendida no valida ni retira su depósito.
- La entrega física del premio ocurre fuera de la cadena.

**Privacidad:** las entregas son públicas y quedan asociadas a la dirección de cada wallet.

## Para desarrolladores

```
contracts/   Contrato, pruebas y despliegue (Solidity, Hardhat 3, viem)
frontend/    Web en español e inglés (React 19, Vite 8, Tailwind 4, wagmi 3)
```

- [Contrato](contracts/README.md): funciones, eventos, red local y despliegue.
- [Web](frontend/README.md): estructura, idiomas, imágenes y publicación.

¿Encontraste un error o tienes una idea? Abre un [issue](https://github.com/Gabrululu/EcoRewards/issues). Si envías un pull request, ejecuta antes, uno tras otro, `pnpm test`, `pnpm typecheck` y `pnpm build`.

## Licencia

MIT. Ver [LICENSE](LICENSE).
