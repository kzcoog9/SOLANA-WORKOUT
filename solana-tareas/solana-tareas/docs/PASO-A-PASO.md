# Guía paso a paso: Playground, pruebas y entrega en GitHub

Proyecto Tareas en Solana. Lo ideal es hacerlo desde una computadora.

## Archivos que usarás

| Archivo | Dónde va |
|---|---|
| `lib.rs` | Playground: `src/lib.rs` |
| `anchor.test.ts` | Playground: `tests/anchor.test.ts` |
| `client.ts` | Playground: `client/client.ts` |
| `solana-tareas.zip` | El repositorio completo, para subir a GitHub |

## Parte 1. Solana Playground

1. Abre **beta.solpg.io**. No necesitas cuenta ni instalar nada.
2. Pulsa **Create a new project**, ponle el nombre `tareas` y elige **Anchor (Rust)**.
3. Abajo a la izquierda pulsa **Not connected** y acepta **Continue**. Se crea una wallet temporal conectada a **devnet**. Confirma que diga devnet.
4. Consigue SOL de prueba. El airdrop por terminal (`solana airdrop`) está cerrado en Devnet y falla con «the RPC faucet is closed». En la terminal escribe `solana address` y copia tu dirección. Luego abre **faucet.solana.com**, elige **Devnet**, pega la dirección y pide los SOL. Comprueba con `solana balance`.
5. Abre `src/lib.rs`, borra todo y pega el contenido de `lib.rs`.
6. Ve a la pestaña **Build & Deploy** (icono de herramienta) y pulsa **Build**. Al compilar, Playground escribe tu ID dentro de `declare_id!`. Si hay errores, copia el mensaje completo y pídele a Claude que lo corrija.
7. Pulsa **Deploy**. Al terminar, copia el **Program ID** y guárdalo.
8. En la pestaña de pruebas crea `tests/anchor.test.ts`, pega `anchor.test.ts` y pulsa **Test**. Esperas 12 pruebas en verde. Toma una captura.
9. Pega `client.ts` en `client/client.ts` y pulsa **Run**. Imprime un enlace de Solana Explorer por cada transacción: guárdalos.
10. En **Build & Deploy**, sección **IDL**, pulsa **Export** y guarda el archivo como `tareas.json`.
11. Copia de vuelta el `src/lib.rs` de Playground, ya con el `declare_id!` lleno, para que el repositorio sea la misma versión que desplegaste.

## Parte 2. Preparar la carpeta del repositorio

1. Descomprime `solana-tareas.zip`.
2. Reemplaza `src/lib.rs` por el de Playground (paso 11).
3. Copia `tareas.json` a `app/src/idl/tareas.json`.
4. Guarda tus capturas en `images/`.
5. Abre `README.md` y completa: tu nombre para el certificado, el correo del registro, el Program ID y un enlace de transacción de Explorer.
6. Marca lo que ya tienes en `docs/EVIDENCIAS.md`.
7. Comprueba que no haya claves privadas ni frases semilla en ningún archivo.

## Parte 3. GitHub

1. En github.com pulsa **+** y luego **New repository**.
2. Nombre `solana-tareas`, visibilidad **Public** (lo más simple para la revisión). No marques README ni `.gitignore`.
3. En la carpeta del proyecto ejecuta:
   ```
   git init
   git add .
   git commit -m "feat: versión entregable"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/solana-tareas.git
   git push -u origin main
   ```
   Sin Git, usa **uploading an existing file** en la web y arrastra el contenido de la carpeta.
4. Si el repositorio es privado: **Settings**, **Collaborators**, **Add people**, e invita a quien indique el curso.
5. Crea un **Release**: **Releases**, **Create a new release**, etiqueta `v1.0.0`, y escribe el Program ID en la descripción.
6. Abre el enlace del repositorio en una ventana de incógnito para comprobar que se ve completo.

## Parte 4. Demo del frontend (opcional, para la sustentación)

1. En la carpeta `app/` ejecuta `npm install` y luego `npm run dev`.
2. Abre `http://localhost:5173`, conecta Phantom o Solflare en **Devnet** y recorre: perfil, proyecto, tarea, cambiar estado, eliminar.

## Lista final

- [ ] Build y Deploy hechos, Program ID guardado
- [ ] 12 pruebas en verde, con captura
- [ ] Enlaces de Explorer guardados
- [ ] `tareas.json` en `app/src/idl/`
- [ ] `src/lib.rs` del repositorio igual al desplegado
- [ ] README con nombre, correo, Program ID y transacción
- [ ] Capturas en `images/`
- [ ] Repositorio visible y con acceso para revisión
- [ ] Fechas y medio de envío confirmados en el curso

## Problemas frecuentes

- **El airdrop dice «faucet is closed» o falla:** es normal en Devnet. Usa faucet.solana.com con tu dirección (`solana address`).
- **El Build da error:** copia el mensaje completo y pide la corrección. Las versiones de Anchor de Playground pueden variar.
- **Una prueba falla:** copia el nombre de la prueba y el mensaje. Cada corrida usa un nombre de perfil nuevo, así que repetir el Test es seguro.
- **Falla `assert` o `web3` en las pruebas:** avisa; puede depender de la versión de Playground.
- **El frontend no compila:** revisa que `app/src/idl/tareas.json` sea el IDL exportado y no el archivo de ejemplo.
- **No tienes SOL:** vuelve a pedirlos en faucet.solana.com. Si el límite del faucet te lo impide, espera o prueba otro faucet de la lista «Airdrops and faucets» de la documentación de Solana.
