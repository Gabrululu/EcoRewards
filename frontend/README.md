# Web

React 19, Vite 8, Tailwind 4 y wagmi 3. Los objetos 3D de la portada usan three.js. Para instalar y ejecutar, ver el [README principal](../README.md#pruébalo).

| Página | Español | Inglés |
|---|---|---|
| Inicio | `/` | `/en/` |
| Canjear | `/canjear` | `/en/redeem` |
| Mi reciclaje | `/mi-reciclaje` | `/en/my-recycling` |
| Bodegas | `/bodegas` | `/en/bodegas` |

- `src/contract/` lo genera `contracts/scripts/setup.ts` al desplegar. No lo edites a mano.
- `src/lib/materials.ts` define tarifas, colores y códigos. Las tarifas deben coincidir con `ratePerKg` del contrato.
- `src/lib/contract.ts` reúne las lecturas y `useAction`, que simula, firma y espera la confirmación.

## Idiomas

Español en `/` e inglés en `/en/`. Los textos se escriben con `t(es, en)` (`src/lib/i18n.ts`) y cada idioma tiene su HTML (`index.html` y `en/index.html`) con su título e imagen. Los nombres de los premios vienen del contrato en español; su traducción está en `src/pages/Rewards.tsx`.

## Logo e imagen para compartir

`public/logo.png` (512 px), `public/apple-touch-icon.png` (180 px), `public/og.png` y `public/og-en.png` (1200x630) salen de `brand/logo.html` y `brand/og.html`. Para regenerarlos, abre con `pnpm dev` `/brand/logo.html`, `/brand/og.html` u `/brand/og.html?en` y captura la página a ese tamaño.

## Publicar en Vercel

- El directorio raíz del proyecto debe ser `frontend`, con acceso a archivos fuera de esa carpeta: el lockfile está en la raíz del repositorio.
- `vercel.json` ya define la compilación y las rutas de los dos idiomas.
- `VITE_RPC_URL` es opcional y permite usar otro RPC. Es pública: no pongas ahí una clave privada.
- El dominio `https://eco-rewards-demo.vercel.app` está escrito en `index.html`, `en/index.html`, `public/robots.txt` y `public/sitemap.xml`. Si publicas en otro, cámbialo ahí o la imagen para compartir no aparecerá.
