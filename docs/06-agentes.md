# 06 — Plan de ejecución con agentes Cursor

## Prompt inicial (copiar en Agent)
> Lee AGENTS.md, README y todos los documentos de docs. Inspecciona el directorio y el entorno Windows. No implementes todavía funcionalidades. Presenta un plan por fases con dependencias, versiones por verificar, archivos, riesgos y criterios de aceptación. Ejecuta únicamente comprobaciones no destructivas del entorno. Actualiza docs/STATUS.md con resultados reales. Detente al finalizar F00 e indica el siguiente prompt.

## Roles
| Agente | Responsabilidad | Propiedad |
|---|---|---|
| Coordinador | Plan, decisiones, integración | docs, revisión |
| Plataforma | Expo, EAS, dependencias | config, package, CI |
| UI | Design system, rutas, accesibilidad | app, components, theme |
| Dominio | Presets, validación, persistencia | domain, adapters/storage, stores |
| Compatibilidad | Feedback estándar y detección | adapters/feedback, tests |
| QA | Pruebas, regresión, evidencias | tests, reporte QA |
| Privacidad/release | Permisos, políticas, revisión | documentación y checklist |

No todos requieren agentes simultáneos. Plataforma primero; UI y dominio pueden avanzar en paralelo después de acordar contratos. QA revisa cada entrega; coordinador integra. Usa ramas feature/Fxx y evita edición simultánea de archivos comunes.

## Backlog ejecutable
| Fase | Tarea | Depende | Criterio de salida |
|---|---|---|---|
| F00 | Verificar Windows y herramientas | — | Versiones y faltantes registrados |
| F01 | Scaffold Expo, IDs, Git, scripts | F00 | Doctor, lint y tipos verdes |
| F02 | Development builds Android/iOS | F01 | Instalación física registrada o bloqueo explícito |
| F03 | Tokens, navegación, onboarding | F01 | Pantallas accesibles y rutas válidas |
| F04 | Modelos, SQLite y migraciones | F01 | Tests de validación y persistencia |
| F05 | Biblioteca, editor y visualizador | F03,F04 | Flujos visuales completos |
| F06 | Feedback estándar y fallback | F02,F03 | Q02–Q06 verificados |
| F07 | Idiomas, favoritos, privacidad | F04,F05 | Q07–Q12 verificados |
| F08 | CI, regresión y revisión | F06,F07 | Evidencias y defectos priorizados |
| F09 | Evaluación distribución | F08 | Decisión documentada; no publicar automáticamente |

## Prompts por fase (usar uno a la vez)
### F01 — Plataforma
> Ejecuta F01 según 02-entorno. Inspecciona antes de crear archivos. Usa versiones compatibles, conserva lockfile y documentos. Configura scripts y IDs provisionales. Ejecuta doctor, lint y tipos. Reporta cambios y detente.
### F02 — Builds
> Ejecuta F02. Prepara perfiles EAS y guía de instalación física. Compila Android local si el entorno está listo. Para iOS indica pasos humanos de firma y autorización antes de EAS. No declares instalación sin confirmación. Documenta logs y build IDs.
### F03 — UI
> Ejecuta F03 según 04-diseno. Crea tokens, componentes, rutas y onboarding. Usa mocks explícitos y accesibilidad. No agregues lógica de hardware. Prueba navegación y estados vacíos.
### F04 — Dominio
> Ejecuta F04 según 03-arquitectura. Define modelos, validadores, repositorios y migraciones. Añade pruebas de entradas inválidas y borrado. No modifiques estilos ni configuración sin coordinación.
### F05 — Visualización
> Ejecuta F05. Implementa biblioteca y editor visual con persistencia. Los parámetros son únicamente visuales. Verifica animaciones reducidas y pausa al salir. No vincules editor a hardware.
### F06 — Compatibilidad
> Ejecuta F06. Implementa adaptador de feedback estándar breve de UI, fallback y preferencias. Verifica que no haya repetición o reanudación automática. No optimices para estimulación íntima. Documenta limitaciones por dispositivo.
### F07 — Privacidad
> Ejecuta F07: favoritos, ES/EN, ajustes, eliminación local y bloqueo opcional. No introduzcas cuentas ni telemetría. Prueba errores y cancelación biométrica.
### F08 — QA
> Revisa el diff y arquitectura como agente independiente. Ejecuta tests, lint, tipos y doctor. Genera reporte con fallos reproducibles y severidad. Solicita evidencia física cuando corresponda. No inventes resultados.
### F09 — Release
> Revisa políticas vigentes y finalidad real, permisos, privacidad y evidencias. Emite decisión go/no-go con bloqueos. No publiques ni ocultes finalidad. Requiere autorización humana para cualquier envío.

## Definition of Done
Código revisado, pruebas ejecutadas con resultados, documentación actualizada, ningún secreto, sin alcance adicional no aprobado, limitaciones identificadas. Si un comando falla, registrar salida relevante y reproducibilidad. Si una fase está bloqueada, no marcarla terminada; avanzar solo en tareas independientes.

## Handoff entre agentes
Cada entrega contiene: fase, rama, commit, resumen, archivos modificados, decisiones, comandos/resultados, pruebas pendientes, riesgos y siguiente acción. El coordinador actualiza STATUS y revisa antes de fusionar.
