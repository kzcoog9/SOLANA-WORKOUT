# Tareas en Solana (Anchor + PDAs)

**Ruta elegida:** proyecto propio, adaptado del template Registro-Ventas-Solana-PDA.
**Autor:** Jorge Bernardo Garcia Diaz — _ email: 21024309@es.uveg.edu.mx_

## Propósito
Gestor de tareas on-chain con tres niveles: un `Perfil` guarda hasta 10 `Proyecto`s y cada proyecto hasta 10 `Tarea`s. Cada elemento es una cuenta PDA que se puede cerrar para recuperar la renta.

## Arquitectura
```
Perfil (raíz)  <- [b"perfil", nombre, owner]
 └─ Proyecto   <- [b"proyecto", perfil, id_proyecto]   (id automático, u16)
     └─ Tarea  <- [b"tarea", proyecto, id_tarea]       (id automático, u16)
```
| Instrucción | Operación | Reglas |
|---|---|---|
| `crear_perfil(nombre)` | Crear | Nombre no vacío, ≤ 30 |
| `crear_proyecto(_nombre, nombre_proyecto)` | Crear | Solo el owner; nombre ≤ 30; máx. 10 proyectos |
| `eliminar_proyecto(_nombre, _id_proyecto)` | Cerrar | Solo si no tiene tareas |
| `crear_tarea(_nombre, _id_proyecto, titulo)` | Crear | Solo el owner; título 1–50; máx. 10 tareas |
| `cambiar_estado(_nombre, _id_proyecto, _id_tarea, nuevo_estado)` | Modificar | Solo el owner; estado 0, 1 o 2 |
| `eliminar_tarea(_nombre, _id_proyecto, _id_tarea)` | Cerrar | Solo si `estado == 2`; renta al owner |

Errores: 6000 `NoOwner`, 6001 `TextoInvalido`, 6002 `LimiteAlcanzado`, 6003 `NoExiste`, 6004 `EstadoInvalido`, 6005 `TareaNoCompletada`, 6006 `TieneTareas`.
Detalle: [docs/MAPA.md](docs/MAPA.md) · Mejoras: [mejoras-funcionales.md](mejoras-funcionales.md) · Gestión ágil: [docs/GESTION-AGIL.md](docs/GESTION-AGIL.md) · Guía paso a paso: [docs/PASO-A-PASO.md](docs/PASO-A-PASO.md).

## Estructura
```
src/lib.rs               Programa Anchor (pegar en Solana Playground)
tests/anchor.test.ts     Pruebas de Playground (12)
client/client.ts         Cliente de Playground (ciclo completo + enlaces)
app/                     Frontend React + Wallet Adapter
  src/solana/            pdas, lecturas, acciones, tx
  src/idl/tareas.json    IDL exportado de Playground
images/                  Capturas de evidencia
docs/                    MAPA, EVIDENCIAS, GESTION-AGIL
.github/                 Plantillas de PR e issues
```

## Despliegue en Devnet (Solana Playground)
1. Abre [beta.solpg.io](https://beta.solpg.io/), crea un proyecto Anchor (Rust) y conecta a Devnet. Para conseguir SOL de prueba, copia tu dirección (`solana address`) y pídela en [faucet.solana.com](https://faucet.solana.com) eligiendo Devnet: el airdrop por terminal está cerrado en Devnet.
2. Pega `src/lib.rs` en el editor. Conserva el `declare_id!` que Playground escribe al compilar.
3. **Build** y luego **Deploy**. Copia el Program ID.
4. **Pruebas:** pega `tests/anchor.test.ts` en la pestaña Test y pulsa Test. También puedes importar el repo con `https://beta.solpg.io/<URL-de-tu-repo>`.
5. **Cliente:** pega `client/client.ts` y pulsa Run; guarda los enlaces de Explorer.
6. **IDL:** Build & Deploy → IDL → Export. Guárdalo en `app/src/idl/tareas.json`.

**Program ID (Devnet):** `FQWkQXqna4teNZxYVttBGxHSZGBjF5T4pbdP1LHzok1G`

## Frontend
```bash
cd app && npm install && npm run dev
```
Abre http://localhost:5173 (o reenvía el puerto 5173 en Codespaces), conecta Phantom/Solflare en Devnet y sigue el flujo: perfil → proyecto → tarea → avanzar estado → eliminar. El IDL debe incluir el Program ID (Anchor 0.30 o superior).

## Cómo probarlo / evidencias
1. Crea un perfil, un proyecto y una tarea; abre "Ver transacción" en Solana Explorer.
2. Marca la tarea como completada y elimínala; luego elimina el proyecto vacío. Las cuentas desaparecen y vuelve la renta.
3. Con `client/client.ts` o los tests ves el rechazo `TareaNoCompletada` al eliminar una tarea pendiente.

- Transacción verificable: _enlace al Explorer (Devnet)_
- Lista de evidencias: [docs/EVIDENCIAS.md](docs/EVIDENCIAS.md); guarda las imágenes en `images/`.

## Aporte propio
- Dominio nuevo (tareas) sobre el patrón de 3 niveles con ids automáticos.
- Eliminación condicionada por regla de negocio: tarea completada y proyecto vacío.
- Límites de 10 validados antes de crear, con error claro.
- Frontend modular con firma, confirmación, recarga de datos y errores traducidos.
- Gestión ágil documentada: backlog, sprints, definición de terminado y trazabilidad.

## Mapeo con la lista de cumplimiento
| Requisito | Dónde |
|---|---|
| Flujo programa ↔ frontend | `app/src/App.tsx`, `app/src/solana/acciones.ts` |
| Autoridad, pertenencia y cierre | `src/lib.rs` (`has_one`, `seeds`, `close`) |
| Firma, confirmación, errores | `app/src/solana/tx.ts` |
| Resultados reproducibles | `tests/anchor.test.ts`, `client/client.ts` |
| Aporte identificable | sección "Aporte propio" |
