# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado semántico.

## [Sin publicar]
- Pendiente: Build, Test y Deploy en Playground; evidencias en `images/`; Program ID en el README.

## [0.3.0] - 3 niveles
### Añadido
- Nivel `Proyecto` entre `Perfil` y `Tarea`; instrucciones `crear_proyecto` y `eliminar_proyecto`.
- Errores `TieneTareas` y contador `total_tareas`.
- Documentación de gestión ágil, plantillas de PR e issues.
### Cambiado
- Las tareas se derivan del proyecto: `[tarea, proyecto, id_tarea]`.
- Frontend con lectura en cadena perfil → proyectos → tareas.

## [0.2.0] - Patrón del template
### Cambiado
- Estructura tipo Playground; tipos permitidos (`u16`, `u8`); enum `Errores`; semilla del perfil con nombre.

## [0.1.0] - Primera versión
- Perfil y tareas (2 niveles) en un workspace Anchor.
