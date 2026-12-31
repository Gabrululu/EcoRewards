# EcoRewards: guía para agentes

- Usa **pnpm** desde la raíz. No agregues `package-lock.json`.
- Red: Polkadot Hub TestNet, chain ID `420420417`. Passet Hub (`420420422`) está apagada; ignora ejemplos que la usen.
- El contrato es EVM estándar (REVM). No agregues `resolc`, `polkavm: true` ni `@parity/hardhat-polkadot`. OpenZeppelin está permitido; el límite de código es 24 KB.
- Multicall3 no está desplegado en la testnet: no agrupes lecturas con multicall.
- Si cambias el contrato, ejecuta `pnpm chain` y `pnpm deploy:local` para regenerar `frontend/src/contract/abi.ts`.
- Nunca muestres ni subas `contracts/.env`.
- La web está en español (es-PE) e inglés (`/en`). Escribe cada texto con `t(es, en)` de `frontend/src/lib/i18n.ts`. Los datos salen del contrato: no inventes cifras de relleno.
- `README.md` y `README.en.md` dicen lo mismo: si cambias uno, cambia el otro.

Antes de terminar ejecuta, uno tras otro, `pnpm test`, `pnpm typecheck` y `pnpm build`. En paralelo, las pruebas y el typecheck compiten por los artefactos de Hardhat.

Documentación: <https://developers.polkadot.com/smart-contracts/get-started/>. Cada página existe también en `.md` (por ejemplo, `/smart-contracts/connect.md`).
