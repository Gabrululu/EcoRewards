# Guía de demo

Recorre el flujo completo: una bodega valida 10 kg de aluminio y la persona canjea un premio.

## Antes de empezar

- Ejecuta la web como indica el [README](README.md#pruébalo).
- Prepara dos cuentas en tu wallet: una será la **bodega** y la otra la **persona** que recicla. Una bodega no puede validarse a sí misma.
- Pide PAS en el [faucet](https://faucet.polkadot.io/) para las dos, con Polkadot Hub TestNet como red. La bodega necesita 0.1 PAS para el depósito y algo más para comisiones; la persona, solo para la comisión del canje.

Si prefieres no depender de la testnet, usa la [red local](contracts/README.md#red-local) con las cuentas de prueba que imprime `pnpm chain`. Son públicas: nunca les envíes fondos reales.

## Pasos

1. **Inicio.** Elige un material, mueve el peso y mira cuántos ECO corresponden.
2. **Persona, en "Mi reciclaje".** Conecta su wallet y pulsa **Copiar dirección**.
3. **Bodega, en "Bodegas".** Cambia a la otra cuenta en la wallet, escribe el nombre de la bodega y pulsa **Registrar con 0.1 PAS**.
4. **Bodega, en "Validar una entrega".** Pega la dirección de la persona, elige aluminio, escribe 10 kg y pulsa **Validar entrega**. Aparece el ticket con 150 ECO.
5. **Persona, en "Canjear".** Vuelve a su cuenta y canjea el descuento de 100 ECO. Le quedan 50.
6. **Inicio.** Los totales ya incluyen la entrega.

Cada operación se confirma en la wallet y tarda unos segundos en registrarse.

## Si algo falla

- **La wallet está en otra red:** acepta el cambio a Polkadot Hub TestNet cuando la web lo pida.
- **No alcanza el saldo:** pide más PAS en el faucet.
- **"Ver transacción" no abre:** el explorador puede estar caído. La operación sigue registrada: "Mi reciclaje" muestra tu saldo y tus entregas.
