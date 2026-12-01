# Gestión ágil del proyecto y del repositorio

Documento para sustentar el proyecto y gestionarlo con Scrum ligero y Kanban.

## 1. Resumen ejecutivo

| | |
|---|---|
| **Producto** | Gestor de tareas on-chain en Solana: `Perfil → Proyecto → Tarea`, cada elemento en su propia cuenta PDA. |
| **Objetivo** | Entregar un programa Anchor en Devnet, con frontend y wallet, que demuestre crear, leer, modificar y cerrar cuentas con reglas de autoridad y pertenencia. |
| **Metodología** | Scrum ligero (3 sprints cortos) con tablero Kanban y límite de trabajo en curso. Equipo de una persona. |
| **Alcance** | 6 instrucciones, 3 cuentas, 7 errores propios, pruebas automatizadas, cliente de evidencia y frontend React. |
| **Fuera de alcance** | Roles y permisos delegados, tokens o NFTs, más de 3 niveles, hosting, mainnet. |
| **Valor** | Cumple la lista de cumplimiento del curso y deja un aporte propio explicable: eliminación condicionada por regla de negocio y límites validados. |
| **Backlog** | 13 historias, 36 puntos de historia (estimación propia). |
| **Estado** | Código del programa, pruebas, cliente, frontend y documentación escritos. **Sin compilar ni desplegar todavía.** Pendiente: Build, Test y Deploy en Playground, evidencias y datos de identificación. |
| **Riesgos principales** | Diferencias de versión de Anchor en Playground, SOL de prueba en Devnet (el airdrop por terminal está cerrado), desajuste de semillas entre programa y cliente. |
| **Siguiente paso** | Sprint 2: compilar, probar, desplegar y guardar el Program ID y las transacciones como evidencia. |

## 2. Por qué esta metodología
- **Fechas fijas y alcance cerrado** (la entrega tiene una lista de cumplimiento): conviene entregar valor en incrementos pequeños y verificables.
- **Una sola persona:** Scrum completo sería ceremonia de más; se conservan sus partes útiles (backlog, sprint, definición de terminado, revisión y retrospectiva) y se añade Kanban para ver el flujo y limitar el trabajo en curso.
- **Riesgo técnico alto al inicio** (compilación y despliegue en cadena): se ataca primero, en el Sprint 1 y 2, para no descubrirlo al final.

## 3. Roles
Una persona asume tres sombreros. Se nombran para tomar decisiones sin mezclarlas.
| Rol | Quién | Responsabilidad |
|---|---|---|
| Product Owner | Participante | Prioriza el backlog y decide qué entra en la entrega |
| Scrum Master | Participante | Protege el tiempo, quita bloqueos, cuida el proceso |
| Desarrollador | Participante | Construye, prueba y documenta |
| Interesados | Mentor/evaluador del curso | Revisan la demo y la lista de cumplimiento |

## 4. Visión del producto
> Para estudiantes de Solana que necesitan practicar el patrón de cuentas relacionadas, este gestor de tareas muestra cómo modelar jerarquías con PDAs, validar autoridad y cerrar cuentas recuperando la renta, a diferencia de ejemplos que solo guardan un dato en una cuenta.

## 5. Product Backlog
Prioridad MoSCoW. Estimación en puntos de historia (relativa, propia).

| ID | Historia | Prio. | Pts | Dónde se resuelve |
|---|---|---|---|---|
| HU-01 | Como usuario, quiero crear un perfil con nombre para agrupar mis proyectos | Must | 2 | `crear_perfil` |
| HU-02 | Como usuario, quiero crear proyectos dentro de mi perfil | Must | 3 | `crear_proyecto` |
| HU-03 | Como usuario, quiero crear tareas dentro de un proyecto | Must | 3 | `crear_tarea` |
| HU-04 | Como usuario, quiero cambiar el estado de una tarea | Must | 2 | `cambiar_estado` |
| HU-05 | Como usuario, quiero eliminar una tarea completada y recuperar la renta | Must | 3 | `eliminar_tarea` |
| HU-06 | Como usuario, quiero eliminar un proyecto vacío para liberar espacio | Should | 2 | `eliminar_proyecto` |
| HU-07 | Como sistema, debo rechazar entradas inválidas y excesos | Must | 2 | `require!`, `Errores` |
| HU-08 | Como desarrollador, quiero pruebas automáticas que demuestren reglas y fallos | Must | 5 | `tests/anchor.test.ts` |
| HU-09 | Como evaluador, quiero un cliente que genere transacciones verificables | Should | 2 | `client/client.ts` |
| HU-10 | Como usuario, quiero conectar mi wallet y ver mis datos | Must | 3 | `app/src/solana/lecturas.ts` |
| HU-11 | Como usuario, quiero operar desde la web con firma, confirmación y errores claros | Must | 5 | `app/src/App.tsx`, `acciones.ts`, `tx.ts` |
| HU-12 | Como evaluador, quiero el Program ID desplegado en Devnet | Must | 2 | Playground |
| HU-13 | Como evaluador, quiero README, evidencias e identificación | Must | 2 | `README.md`, `docs/`, `images/` |

### Criterios de aceptación (ejemplos)
- **HU-03.** Dado un proyecto con menos de 10 tareas, cuando el owner crea una tarea con título válido, entonces se crea la cuenta PDA, su clave queda en `proyecto.tareas`, `total_tareas` sube en 1 y el estado es 0.
- **HU-05.** Dada una tarea en estado 0 o 1, cuando se intenta eliminar, entonces falla con `TareaNoCompletada`. Dada una tarea en estado 2, entonces la cuenta se cierra, la renta vuelve al owner y `total_tareas` baja en 1.
- **HU-06.** Dado un proyecto con tareas, cuando se intenta eliminar, entonces falla con `TieneTareas`.
- **HU-07.** Dado un título vacío o con solo espacios, entonces falla con `TextoInvalido`. Dada una undécima tarea en un proyecto, entonces falla con `LimiteAlcanzado`.
- **HU-11.** Dada una firma cancelada en la wallet, entonces la interfaz muestra "Cancelaste la firma" y no cambia los datos.

## 6. Plan de sprints
Cada sprint dura 1–2 días de trabajo; ajusta las fechas al calendario del curso.

| Sprint | Meta | Historias | Pts | Demo al cierre |
|---|---|---|---|---|
| 1. Programa | El programa expresa las reglas en código | HU-01 a HU-07 | 17 | `lib.rs` revisado contra el checklist de errores frecuentes |
| 2. Calidad y cadena | El programa compila, pasa pruebas y está en Devnet | HU-08, HU-09, HU-12 | 9 | Build + Test en verde y Program ID |
| 3. Experiencia y entrega | Un usuario completa el flujo desde la web y el repo queda entregable | HU-10, HU-11, HU-13 | 10 | Demo con una transacción verificable en Explorer |

Estado actual: Sprint 1 con el código escrito; los Sprints 2 y 3 tienen su trabajo adelantado en código, pero **ninguna historia se da por terminada hasta cumplir la definición de terminado**.

## 7. Definiciones
**Definición de listo (para entrar a un sprint)**
- Historia con criterios de aceptación en formato Dado/Cuando/Entonces.
- Estimada y sin dependencias bloqueantes.

**Definición de terminado (para cerrar una historia)**
- Build en Playground sin errores.
- Pruebas relacionadas en verde, con captura.
- Revisión de la lista de errores frecuentes (semillas, `mut`, `has_one`, `max_len`, préstamos).
- IDL re-exportado y `app/src/solana/` coherente con el programa.
- README o docs actualizados.
- Sin claves privadas ni frases semilla en el repo.
- Evidencia: enlace de Explorer o captura.

## 8. Tablero Kanban
`Backlog → Listo → En curso (máx. 2) → En revisión (PR) → Hecho`
- El límite de 2 en curso evita abrir frentes que luego no se cierran.
- Una tarjeta entra a "En revisión" solo con su pull request abierto; pasa a "Hecho" cuando cumple la definición de terminado.
- Etiquetas: `historia`, `bug`, `docs`, `deuda`.

## 9. Ceremonias (adaptadas)
| Ceremonia | Duración | Salida |
|---|---|---|
| Planificación del sprint | 30 min | Meta y lista de historias |
| Daily escrito | 5 min | Tres líneas: ayer, hoy, bloqueos |
| Revisión (demo) | 20 min | Demo ante el mentor o grabada; se actualiza el backlog |
| Retrospectiva | 15 min | Una mejora concreta para el siguiente sprint |

Preguntas de retrospectiva: qué funcionó, qué frenó (por ejemplo, un error de compilación), qué cambio una cosa en el próximo sprint.

## 10. Gestión del repositorio
**Flujo: GitHub Flow**
- `main` siempre contiene lo que se puede compilar y demostrar. Se protege exigiendo pull request, incluso trabajando solo.
- Una rama corta por historia: `feat/hu-03-crear-tarea`, `fix/seed-tarea`, `docs/gestion-agil`.
- Pull request con la plantilla de `.github/PULL_REQUEST_TEMPLATE.md` y merge por *squash*.

**Commits convencionales**
`feat: agrega crear_tarea con id automático`, `fix: corrige semilla de proyecto`, `test: cubre límite de 10 tareas`, `docs: actualiza MAPA`.

**Issues, hitos y etiquetas**
- Un issue por historia (plantilla en `.github/ISSUE_TEMPLATE/`), con su `HU-xx` en el título.
- Un *milestone* por sprint; el tablero de GitHub Projects refleja el Kanban.

**Versionado y entregas**
- Versionado semántico con etiquetas `v0.3.0`, `v1.0.0` para la entrega. `CHANGELOG.md` resume cada versión.
- La versión entregada se publica como *release* con el Program ID de Devnet y el enlace a una transacción.

**Higiene**
- `.gitignore` excluye `node_modules`, `.env`, `target` y cualquier archivo de claves.
- Nunca se sube una clave privada ni una frase semilla. Se trabaja solo en Devnet.
- Si cambia el programa: re-exportar el IDL a `app/src/idl/tareas.json` en el mismo pull request.

**Estructura**
```
src/lib.rs          programa
tests/              pruebas de Playground
client/             cliente de evidencia
app/                frontend (src/solana = pdas, lecturas, acciones, tx)
docs/               MAPA, EVIDENCIAS, GESTION-AGIL
images/             capturas
.github/            plantillas de PR e issues
```

## 11. Trazabilidad con la lista de cumplimiento
| Criterio del curso | Historias | Evidencia |
|---|---|---|
| Flujo funcional entre programa y frontend | HU-10, HU-11 | Captura del frontend y transacción en Explorer |
| Reglas críticas de autoridad, pertenencia y cierre | HU-04, HU-05, HU-06, HU-07 | `has_one`, `seeds`, `close`; pruebas de intruso, `TareaNoCompletada` y `TieneTareas` |
| Firma, confirmación, actualización de datos y errores básicos | HU-11 | `app/src/solana/tx.ts`; mensajes en la interfaz |
| Resultados reproducibles | HU-08, HU-09, HU-12 | `tests/anchor.test.ts`, `client/client.ts`, README con pasos |
| Aporte identificable y explicado | HU-05, HU-06, HU-07 | README: sección "Aporte propio" |
| Entregables del repositorio | HU-12, HU-13 | Program ID, `docs/EVIDENCIAS.md`, nombre y correo en el README |

## 12. Métricas
| Métrica | Cómo se mide | Meta |
|---|---|---|
| Velocidad | Puntos cerrados por sprint | Cerrar lo comprometido (17, 9 y 10) |
| Avance (burndown) | Puntos restantes cada día | Línea descendente hasta 0 al cierre |
| Tiempo de ciclo | Días de "En curso" a "Hecho" | ≤ 1 día por historia |
| Pruebas | Pruebas en verde / total (12) | 12 de 12 |
| Defectos | Bugs abiertos tras la demo | 0 críticos |
| Trabajo en curso | Tarjetas en "En curso" | ≤ 2 |

## 13. Riesgos
| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Playground usa otra versión de Anchor y el código no compila | Media | Alto | Compilar en el Sprint 2; pegar el error completo y corregir |
| SOL de prueba en Devnet: el airdrop por terminal está cerrado | Alta | Medio | Pedir SOL en faucet.solana.com con tiempo; tener un faucet alterno |
| Semillas del cliente distintas a las del programa | Media | Alto | `pdas.ts` como única fuente de PDAs; pruebas que derivan las mismas semillas |
| IDL desactualizado en el frontend | Media | Medio | Re-exportar el IDL en el mismo PR que cambia el programa |
| Crecimiento de alcance | Media | Medio | Backlog priorizado; lo no pedido va a la sección "Siguientes pasos" |
| Falta de tiempo | Media | Alto | Los *Must* primero; los *Should* se recortan sin romper la entrega |

## 14. Guion de sustentación (8 minutos)
1. **Problema y visión (1 min).** Qué resuelve y por qué un gestor jerárquico.
2. **Modelo de cuentas (2 min).** El árbol de semillas y por qué cada hijo se deriva de su padre.
3. **Reglas del programa (2 min).** `has_one`, `seeds + bump`, cierre condicionado, límites, ids que no se reutilizan.
4. **Demo (2 min).** Crear perfil, proyecto y tarea; intentar eliminar una pendiente (rechazo); completar y eliminar; mostrar la transacción en Explorer.
5. **Gestión (1 min).** Backlog, sprints, definición de terminado y trazabilidad con la lista de cumplimiento.

### Preguntas probables
- **¿Por qué PDAs?** Porque la dirección se deriva de semillas conocidas: el programa y el cliente calculan la misma cuenta sin guardar claves, y solo el programa puede firmar por ella.
- **¿Cómo se garantiza que solo el dueño modifica?** `owner` firma y `has_one = owner` compara con el `owner` guardado en el perfil; además las semillas incluyen la clave del owner.
- **¿Qué pasa con la renta al eliminar?** `close = owner` cierra la cuenta y devuelve sus lamports al owner.
- **¿Por qué `id_counter` nunca baja?** Para no reutilizar PDAs: un id eliminado no puede reaparecer con otro contenido.
- **¿Por qué un máximo de 10?** Los `Vec` tienen `max_len` fijo y el espacio se reserva al crear; el límite se valida antes para dar un error claro.
- **¿Qué ocurre si una transacción falla?** Es atómica: se revierte completa y solo se paga la comisión; la interfaz muestra el error.
- **¿Cuál es tu aporte?** Dominio nuevo sobre el patrón de 3 niveles, eliminación condicionada por una regla de negocio, validaciones y límites, pruebas de casos de fallo y gestión ágil documentada.
- **¿Qué mejorarías?** Roles con permisos delegados, cliente generado con Codama, integración continua y más pruebas del frontend.

## 15. Siguientes pasos (fuera de esta entrega)
- Roles y permisos delegados por proyecto.
- Cliente generado con Codama a partir del IDL.
- Integración continua que compile y pruebe en cada pull request.
- Pruebas de interfaz.
