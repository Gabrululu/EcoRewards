# Contrato

[`EcoRewards.sol`](contracts/EcoRewards.sol) reúne el token ECO (ERC-20, 18 decimales), las bodegas, las entregas y los premios. La dirección y los datos de la red están en el [README principal](../README.md#contrato-y-red).

Polkadot Hub ejecuta bytecode EVM con REVM: se compila con `solc` normal, sin `resolc` ni `@parity/hardhat-polkadot`.

## Funciones

| Quién | Función | Qué hace |
|---|---|---|
| Cualquiera | `registerBodega(name)` | Registra la bodega con un depósito de al menos `minStake` |
| Bodega | `validateRecycling(user, material, grams)` | Guarda la entrega y emite ECO a `user` |
| Bodega | `exitBodega()` | Da de baja la bodega y devuelve su depósito |
| Persona | `redeemReward(rewardId, quantity, maxCost)` | Quema ECO y descuenta stock. `maxCost` protege de un cambio de precio |
| Owner | `addReward`, `updateReward` | Administra el catálogo |
| Owner | `setBodegaSuspended(bodega, suspended)` | Suspende o rehabilita una bodega |

- `material`: `0` PET, `1` papel y cartón, `2` vidrio, `3` aluminio.
- El peso va en gramos: 1.5 kg es `1500`.
- Consultas: `getStats`, `getRewards`, `getBodega`, `getBodegas`, `getUserRecords`, `userRecordCount`, `quote` y `ratePerKg`. `getBodegas` y `getUserRecords` se piden por páginas (`offset`, `limit`).
- Eventos: `BodegaRegistered`, `BodegaExited`, `BodegaSuspensionChanged`, `RecyclingValidated`, `RewardSet` y `RewardRedeemed`.
- Multicall3 no está en la testnet: haz las lecturas por separado.

El ABI está en [`abi.ts`](../frontend/src/contract/abi.ts).

## Pruebas

Desde la raíz del repositorio:

```bash
pnpm --filter ecorewards-contracts test
```

Usan la red simulada de Hardhat, no Polkadot. Antes de cambiar algo que dependa del gas o del tiempo, pruébalo también en la testnet.

## Red local

Desde la raíz, en tres terminales:

```bash
pnpm chain
pnpm deploy:local
pnpm --filter ecorewards-frontend dev:local
```

## Desplegar en testnet

1. Copia `.env.example` a `.env` y pon la clave de una cuenta que uses **solo para pruebas**. Nunca subas ese archivo.
2. Pide PAS para esa cuenta en el [faucet](https://faucet.polkadot.io/).
3. Desde la raíz, ejecuta `pnpm deploy:testnet`. Despliega el contrato, carga el catálogo inicial de premios y escribe el ABI y la dirección en `frontend/src/contract/`. La cuenta que despliega queda como owner.
4. Opcional: `pnpm --filter ecorewards-contracts verify:testnet` publica el código en Blockscout.
5. Sube los cambios de `frontend/src/contract/` e `ignition/deployments/chain-420420417/`, y publica la web.

Ignition recuerda el despliegue guardado en `ignition/deployments/`: si el contrato no cambió, repetir el comando no crea otro.
