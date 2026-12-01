#!/usr/bin/env bash
# Crea etiquetas, hitos (sprints), 13 issues (HU-01 a HU-13) y ramas locales.
# Requisitos: GitHub CLI (https://cli.github.com), `gh auth login` hecho,
# y ejecutar el script DENTRO de la carpeta del repositorio ya subido a GitHub.
# Ejecútalo una sola vez: si lo repites, se duplicarán los issues.
set -euo pipefail

gh repo view >/dev/null || { echo "Ejecuta esto dentro de tu repo de GitHub"; exit 1; }

echo "→ Etiquetas"
gh label create historia --color 0E8A16 --description "Historia de usuario" --force
gh label create bug      --color D73A4A --description "Defecto"             --force
gh label create docs     --color 0075CA --description "Documentación"       --force
gh label create must     --color B60205 --description "MoSCoW: Must"        --force
gh label create should   --color FBCA04 --description "MoSCoW: Should"      --force

echo "→ Hitos (un hito por sprint)"
gh api repos/:owner/:repo/milestones -f title="Sprint 1 - Programa" \
  -f description="El programa expresa las reglas en código" >/dev/null
gh api repos/:owner/:repo/milestones -f title="Sprint 2 - Calidad y cadena" \
  -f description="Compila, pasa pruebas y está en Devnet" >/dev/null
gh api repos/:owner/:repo/milestones -f title="Sprint 3 - Experiencia y entrega" \
  -f description="Flujo completo desde la web y repo entregable" >/dev/null

S1="Sprint 1 - Programa"
S2="Sprint 2 - Calidad y cadena"
S3="Sprint 3 - Experiencia y entrega"

# ID | rama | título | prioridad | puntos | sprint | criterio de aceptación
HISTORIAS=(
"HU-01|feat/hu-01-crear-perfil|Crear un perfil con nombre|must|2|$S1|Dado un nombre válido (1-30 caracteres), cuando el owner crea el perfil, entonces se crea la cuenta PDA con id_counter 0 y sin proyectos."
"HU-02|feat/hu-02-crear-proyecto|Crear proyectos dentro del perfil|must|3|$S1|Dado un perfil con menos de 10 proyectos, cuando el owner crea un proyecto, entonces su PDA queda en perfil.proyectos e id_counter sube en 1."
"HU-03|feat/hu-03-crear-tarea|Crear tareas dentro de un proyecto|must|3|$S1|Dado un proyecto con menos de 10 tareas, cuando el owner crea una tarea con título válido, entonces su PDA queda en proyecto.tareas, total_tareas sube en 1 y el estado es 0."
"HU-04|feat/hu-04-cambiar-estado|Cambiar el estado de una tarea|must|2|$S1|Dado un estado 0, 1 o 2, cuando el owner lo asigna, entonces se guarda y se registra el valor anterior y el nuevo. Un estado mayor a 2 falla con EstadoInvalido."
"HU-05|feat/hu-05-eliminar-tarea|Eliminar una tarea completada y recuperar la renta|must|3|$S1|Dada una tarea en estado 0 o 1, eliminar falla con TareaNoCompletada. Dada una en estado 2, la cuenta se cierra, la renta vuelve al owner y total_tareas baja en 1."
"HU-06|feat/hu-06-eliminar-proyecto|Eliminar un proyecto vacío|should|2|$S1|Dado un proyecto con tareas, eliminar falla con TieneTareas. Dado uno vacío, se cierra y la renta vuelve al owner."
"HU-07|feat/hu-07-validaciones|Rechazar entradas inválidas y excesos|must|2|$S1|Un texto vacío o solo espacios falla con TextoInvalido. La tarea 11 de un proyecto o el proyecto 11 de un perfil fallan con LimiteAlcanzado."
"HU-08|test/hu-08-pruebas|Pruebas automáticas de reglas y fallos|must|5|$S2|Las 12 pruebas de tests/anchor.test.ts pasan en Playground (adjuntar captura)."
"HU-09|feat/hu-09-cliente-evidencia|Cliente que genera transacciones verificables|should|2|$S2|Al ejecutar client/client.ts se imprimen enlaces de Explorer para cada transacción."
"HU-10|feat/hu-10-leer-datos|Conectar la wallet y ver mis datos|must|3|$S3|Con la wallet conectada en Devnet se listan mis perfiles, proyectos y tareas."
"HU-11|feat/hu-11-operar-desde-web|Operar desde la web con firma, confirmación y errores claros|must|5|$S3|Cada acción pide firma, espera confirmación, recarga los datos y muestra el enlace de Explorer. Una firma cancelada muestra un mensaje claro y no cambia los datos."
"HU-12|feat/hu-12-despliegue-devnet|Desplegar en Devnet y registrar el Program ID|must|2|$S2|El programa está desplegado en Devnet y el Program ID figura en el README."
"HU-13|docs/hu-13-entrega|README, evidencias e identificación|must|2|$S3|El README tiene nombre y correo del registro, Program ID, enlace de transacción y capturas en images/."
)

echo "→ Issues y ramas"
for h in "${HISTORIAS[@]}"; do
  IFS='|' read -r id rama titulo prio pts sprint criterio <<< "$h"
  cuerpo="**Como** usuario del curso, **quiero** ${titulo,}.

## Criterios de aceptación
- ${criterio}

## Notas
- Prioridad (MoSCoW): ${prio}
- Estimación: ${pts} puntos
- Rama sugerida: \`${rama}\`"
  etiqueta="historia,${prio}"
  gh issue create --title "${id}: ${titulo}" --body "$cuerpo" \
    --label "$etiqueta" --milestone "$sprint" >/dev/null
  git branch "$rama" 2>/dev/null || true   # solo local; empuja la que uses con: git push -u origin <rama>
  echo "  ✔ ${id}  (${rama})"
done

echo
echo "Listo. Revisa: gh issue list   |   git branch"
echo "Para trabajar una historia:  git switch feat/hu-03-crear-tarea"
