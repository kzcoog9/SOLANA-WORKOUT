# Mejoras funcionales

## Programa (`src/lib.rs`)
- Archivo único listo para Solana Playground (`declare_id!("")` vacío; Playground lo completa).
- Jerarquía de 3 niveles `Perfil → Proyecto → Tarea`, con ids automáticos y contadores propios.
- `LimiteAlcanzado`: se valida antes de crear (máx. 10 proyectos por perfil y 10 tareas por proyecto) para evitar un error confuso.
- `eliminar_tarea` solo funciona con la tarea completada (`TareaNoCompletada`); `eliminar_proyecto` solo con el proyecto vacío (`TieneTareas`). Los ids no se reutilizan.
- `cambiar_estado` registra con `msg!` el valor anterior y el nuevo.
- Todos los contextos validan la cadena completa con `seeds` + `bump` y `has_one = owner @ Errores::NoOwner` en la raíz.

## Pruebas y cliente (Playground)
- `tests/anchor.test.ts`: 12 pruebas (crear en los 3 niveles, título vacío, estado inválido, eliminar sin completar, intruso, proyecto con tareas, cambiar + eliminar, límites de 10).
- `client/client.ts`: ciclo completo con enlace de Explorer por transacción.

## Frontend (`app/`)
- Módulos `src/solana/` (`pdas`, `lecturas`, `acciones`, `tx`).
- Lectura en cadena perfil → proyectos → tareas, contadores `n/10`, botones bloqueados en los límites y errores de wallet/saldo traducidos.

## Gestión
- `docs/GESTION-AGIL.md`: resumen ejecutivo, backlog, sprints, definición de terminado, flujo de ramas y guion de sustentación.
- `.github/`: plantillas de pull request e issues; `CHANGELOG.md`.

## Límites conocidos
- Un solo owner por perfil; sin roles ni permisos delegados.
- Cliente con Anchor + IDL; no se generó con Codama.
- Nada de esto se compiló ni se ejecutó en el entorno donde se escribió: el primer Build y Test en Playground son la verificación real.
- Los ids son u16: tras 65 535 elementos creados en un mismo padre ya no se pueden crear más.
