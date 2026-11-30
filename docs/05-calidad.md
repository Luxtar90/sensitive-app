# 05 — QA, privacidad y distribución

## Pruebas automatizadas
Configurar Jest compatible con Expo y React Native Testing Library; ESLint y TypeScript. Añadir scripts lint, typecheck, test:ci y ejecutar `npx expo-doctor`. CI en GitHub Actions con Node fijado, npm ci, lint, typecheck, test:ci. No incluir credenciales ni iniciar builds de pago automáticamente. Maestro opcional para pruebas de flujo en dispositivos compatibles; validar plataforma/entorno antes de instalar.

## Casos manuales mínimos
| ID | Caso | Resultado esperado |
|---|---|---|
| Q01 | Instalación en Android e iPhone | Arranca sin error |
| Q02 | Dispositivo sin soporte | Modo visual operativo |
| Q03 | Feedback desactivado | No activa hardware |
| Q04 | Demo breve estándar | Solo por acción explícita, sin repetición |
| Q05 | Salir de pantalla / bloquear | Previsualización detenida |
| Q06 | Llamada/interrupción | No se reactiva automáticamente |
| Q07 | Reiniciar app | Favoritos y preferencias persisten |
| Q08 | Borrar datos | Datos eliminados tras confirmar |
| Q09 | Sin internet | Funciones locales disponibles |
| Q10 | Idiomas y tamaños grandes | Sin texto cortado ni controles inaccesibles |
| Q11 | Biometría no disponible/cancelada | Flujo seguro, sin bloqueo irrecuperable |
| Q12 | Entrada inválida | Error claro; base íntegra |

Registrar modelo, versión OS, build ID, commit, fecha, resultado y evidencia no sensible. No marcar un caso físico aprobado mediante simulador.

## Seguridad y privacidad
No usar teléfono como dispositivo íntimo; evitar contacto íntimo directo. No afirmar límites térmicos universales ni realizar ensayos prolongados. Detener pruebas ante calor o comportamiento inesperado. No añadir permisos que no sean imprescindibles. Revisar manifests y entitlements. No almacenar secretos en Git, capturas o logs. No recopilar datos de uso íntimo ni analytics por defecto.

## Puertas de lanzamiento
G1: pruebas automatizadas verdes. G2: ambos teléfonos físicos validados. G3: revisión privacidad, accesibilidad y seguridad. G4: revisión de finalidad real y políticas vigentes de distribución. G5: autorización humana explícita de publicación. Google Play restringe ayudas sexuales funcionales; Apple evalúa contenido y seguridad. No cambiar metadatos para ocultar finalidad, no asumir que TestFlight o distribución interna elimina restricciones. No hay aprobación garantizada. El MVP de demostración no equivale al producto íntimo inicialmente planteado.
