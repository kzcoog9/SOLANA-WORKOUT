# Mapa de equivalencias y resumen para el frontend

Patrón del template (Registro → Cliente → Venta) adaptado a un caso de tareas, con 3 niveles.

| Template | Este proyecto |
|---|---|
| Registro | Perfil |
| Cliente | Proyecto |
| Venta | Tarea |
| `registro.clientes` / `id_counter` | `perfil.proyectos` / `id_counter` |
| `cliente.historial` / `compras` | `proyecto.tareas` / `total_tareas` |
| `hacer_devolucion` | `eliminar_tarea` |

## Árbol de cuentas
```
Perfil (raíz)  <- [b"perfil", nombre, owner]
 └─ Proyecto   <- [b"proyecto", perfil, id_proyecto]   id automático (contador en Perfil)
     └─ Tarea  <- [b"tarea", proyecto, id_tarea]       id automático (contador en Proyecto)
```
Ids u16 en little-endian (2 bytes).
Unicidad: un owner no puede repetir el `nombre` de un perfil. Los ids se numeran solos y no se reutilizan.

## Cuentas
| Cuenta | Campo | Tipo | max_len | Origen |
|---|---|---|---|---|
| Perfil | owner | Pubkey | – | patrón |
| Perfil | nombre | String | 30 | propuesto |
| Perfil | proyectos | Vec<Pubkey> | 10 | patrón |
| Perfil | id_counter | u16 | – | patrón |
| Proyecto | id_proyecto | u16 | – | patrón |
| Proyecto | nombre | String | 30 | propuesto |
| Proyecto | tareas | Vec<Pubkey> | 10 | patrón |
| Proyecto | total_tareas | u16 | – | patrón |
| Proyecto | id_counter | u16 | – | patrón |
| Tarea | id_tarea | u16 | – | patrón |
| Tarea | titulo | String | 50 | propuesto |
| Tarea | estado | u8 (0 pendiente, 1 en progreso, 2 completada) | – | propuesto |

## Instrucciones
| Nombre | Argumentos (en orden) | Cuentas | Qué hace |
|---|---|---|---|
| crear_perfil | nombre | owner (firma, mut), perfil (init), system_program | Crea la raíz |
| crear_proyecto | _nombre, nombre_proyecto | owner (firma, mut), perfil (mut), proyecto (init), system_program | Crea el proyecto con id automático y guarda su PDA en `perfil.proyectos` |
| eliminar_proyecto | _nombre, _id_proyecto | owner (firma, mut), perfil (mut), proyecto (close = owner) | Quita la PDA del vector y cierra la cuenta; solo si no tiene tareas |
| crear_tarea | _nombre, _id_proyecto, titulo | owner (firma, mut), perfil, proyecto (mut), tarea (init), system_program | Crea la tarea con id automático, guarda su PDA en `proyecto.tareas` y suma 1 a `total_tareas` |
| cambiar_estado | _nombre, _id_proyecto, _id_tarea, nuevo_estado | owner (firma), perfil, proyecto, tarea (mut) | Cambia el estado y registra el valor anterior y el nuevo |
| eliminar_tarea | _nombre, _id_proyecto, _id_tarea | owner (firma, mut), perfil, proyecto (mut), tarea (close = owner) | Quita la PDA del vector, resta 1 a `total_tareas` y cierra la cuenta; solo si `estado == 2` |

## Errores
| Código | Nombre |
|---|---|
| 6000 | NoOwner |
| 6001 | TextoInvalido |
| 6002 | LimiteAlcanzado |
| 6003 | NoExiste |
| 6004 | EstadoInvalido |
| 6005 | TareaNoCompletada |
| 6006 | TieneTareas |

## Ajustes respecto a la versión de 2 niveles (y su motivo)
- Nuevo nivel `Proyecto` entre `Perfil` y `Tarea`: replica la jerarquía de 3 niveles del template.
- Las tareas pasan a derivarse del proyecto (`[tarea, proyecto, id]`), con su propio `id_counter`.
- `total_tareas` +1/−1: es el contador del nivel intermedio (como `compras`).
- `eliminar_proyecto` (propuesta): sin ella los 10 espacios de proyecto quedarían ocupados para siempre. Exige que el proyecto esté vacío para no dejar tareas huérfanas (`TieneTareas`).
- `NuevaTarea`, `ModificarTarea` y `EliminarTarea` incluyen la cadena completa `perfil → proyecto → tarea`, cada cuenta validada con `seeds` + `bump`.
- `perfil` solo es `mut` donde cambia su vector (crear/eliminar proyecto).

## Resumen para el frontend
- Semillas: ver el árbol de arriba.
- Métodos del IDL: `crearPerfil(nombre)`, `crearProyecto(nombre, nombreProyecto)`, `eliminarProyecto(nombre, idProyecto)`, `crearTarea(nombre, idProyecto, titulo)`, `cambiarEstado(nombre, idProyecto, idTarea, nuevoEstado)`, `eliminarTarea(nombre, idProyecto, idTarea)`.
- Límites: nombre de perfil y de proyecto ≤ 30, título ≤ 50, máximo 10 proyectos por perfil y 10 tareas por proyecto.
- Lectura: perfiles de una wallet con `memcmp` en offset 8 (`owner`); proyectos y tareas con las PDAs de `perfil.proyectos` y `proyecto.tareas`.
