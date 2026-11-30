# Estado del proyecto

F00 y F01 cerradas. F02 dejó los perfiles EAS y no compiló nada. F03 reemplazó la plantilla por la interfaz de Sensitive. F04 guarda presets y preferencias en SQLite. F05 completa la biblioteca, el editor y la previsualización gráfica. F06 pide un toque breve del sistema, una sola vez. F07 guarda favoritos e idioma, borra los datos locales con confirmación y deja el bloqueo apagado si el sistema no puede desbloquear. F08 revisó el árbol de trabajo: las pruebas locales pasan y no hay workflow de CI. No hay build ID ni teléfono instalado.

| Fase | Estado | Evidencia |
|---|---|---|
| F00 | Completada con bloqueos | Comandos del 2026-11-29 en el registro |
| F01 | Completada | `sensitive-app`: doctor 20/20, lint 0, typecheck 0. Sin build Android |
| F02 | Perfiles listos; instalación no hecha | `eas.json` validado en local. `java`, `adb` y `ANDROID_HOME` ausentes. Sin build |
| F03 | Completada en web | Rutas, onboarding y estados vacíos probados en `http://localhost:8091`. lint 0, typecheck 0. Sin build nativa |
| F04 | Completada en web | SQLite, Zod y borrado. `npm test` 14/14. typecheck 0, lint 0. Recarga web comprobada. Sin build nativa |
| F05 | Completada en web | Biblioteca, editor y previsualización gráfica. `npm test` 20/20. Movimiento reducido y pausa al salir comprobados. Sin build nativa |
| F06 | Completada en web; sensación física no comprobada | Un toque `Light` por acción. `npm test` 27/27. Sin repetición al salir. Sin teléfono |
| F07 | Completada en web; biometría no comprobada | Favoritos, ES/EN, borrado y bloqueo opcional. `npm test` 32/32. Sin teléfono |
| F08 | Revisión hecha; CI ausente | `npm test` 32/32, typecheck 0, lint 0, doctor 20/20. `npm audit` exit 1, 3 moderate. Sin workflow ni teléfono |
| F09 | Pendiente | Falta la decisión de distribución |

## Decisiones iniciales
Expo + TypeScript, EAS iOS, almacenamiento local, npm, demostración háptica general breve. Finalidad íntima y viabilidad de distribución pendientes de evaluación específica.

## Decisiones de F00 y F01
- Alcance aprobado: MVP de `docs/01-producto.md`. No se amplió funcionalidad.
- SDK fijado por el scaffold: Expo SDK 58 (`expo` ~58.1.0). Node v24.22.1 entra en `^24.3.0`. No se cambió de Node.
- Proyecto en `sensitive-app`, carpeta hermana de este paquete, dentro de OneDrive. Se continuó aquí porque se pidió seguir. El riesgo de bloqueo de `node_modules` y Metro sigue abierto.
- ID provisional `com.luxtarlabs.sensitive` escrito en `app.config.ts` para iOS y Android. La titularidad no está confirmada. No se publica.
- La plantilla `default@sdk-58` ya traía Expo Router, Reanimated 4.7.1, Gesture Handler y Worklets. No se reinstalaron. Skia no se agregó.
- Las pantallas de ejemplo de la plantilla se conservan. La navegación y el onboarding de Sensitive son F03.
- No se ejecutó `npm audit fix --force`. Quedan 3 avisos moderados de `minimatch` a través de `@expo/fingerprint` y `expo`.
- `create-expo-app` dejó el repositorio en `sensitive-app`, rama `master`, commit `148d0d2` (`Initial commit`). Los cambios de F01 siguen sin commit: no fue solicitado.

## Versiones registradas

| Pieza | Versión |
|---|---|
| create-expo-app | 5.0.0 |
| Plantilla | default@sdk-58 |
| Expo SDK | 58.0.0 (`expo` ~58.1.0) |
| React Native | 0.88.1 |
| React | 19.3.0 |
| TypeScript | ~6.0.3, `strict: true` |
| expo-router | ~58.0.33 |
| expo-dev-client | ~58.0.22 |
| expo-haptics | ~58.0.8 |
| expo-sqlite | ~58.0.18 |
| expo-secure-store | ~58.0.3 |
| expo-local-authentication | ~58.0.3 |
| expo-localization | ~58.0.5 |
| react-native-svg | 15.16.0 |
| react-native-reanimated | 4.7.1 |
| react-native-worklets | 0.13.0 |
| react-native-gesture-handler | ~3.3.0 |
| zustand | ^5.1.0 |
| zod | ^4.6.7 |
| i18next / react-i18next | ^27.2.10 / ^18.0.3 |
| eslint / eslint-config-expo | ^9.39.5 / ~58.0.4 |
| expo-doctor | ^1.21.9 |
| Node / npm | v24.22.1 / 11.19.1 |

`npx expo config --type public` resolvió `ios.bundleIdentifier` y `android.package` a `com.luxtarlabs.sensitive`. Nombre y slug visibles: `sensitive-app`.

## F02 — perfiles y bloqueo de instalación

Revisión del 2026-11-29, sin instalar herramientas y sin cuenta:

| Comprobación | Resultado |
|---|---|
| `java -version` | No reconocido. `JAVA_HOME` vacío |
| `adb version` | No reconocido. `ANDROID_HOME` y `ANDROID_SDK_ROOT` vacíos |
| `npx expo run:android` | No se ejecutó. Faltan las tres condiciones |
| `eas-cli` | 27.11.0, `win32-x64`, Node v24.22.1. Solo `--version` |
| `eas config --non-interactive` | Exit 1. Pidió `eas login` o `EXPO_TOKEN`. No se inició sesión ni se creó token |
| Esquema local de `@expo/eas-json` | `eas.json` válido. Sin clave `submit` |
| Build ID | Ninguno. Android e iOS sin compilar |
| Teléfono | Ninguno declarado |

`sensitive-app/eas.json`:

- `development`: cliente de desarrollo, distribución `internal`, Android APK, iOS en dispositivo (`simulator: false`).
- `preview`: distribución `internal`, Android APK.
- `production`: `autoIncrement` y distribución `internal`.
- `cli.appVersionSource`: `local`. `cli.version`: `>=27.11.0`.

El esquema de EAS 27 pone `distribution` en `store` si el perfil no lo dice. El perfil `production` lo fija en `internal` para que el archivo no apunte a App Store ni a Play. No hay `submit`. Ese perfil no autoriza una publicación.

## Pasos humanos antes de cualquier build de iOS

Los ejecuta el titular. El agente no pide ni usa contraseñas, Apple ID ni `EXPO_TOKEN`.

1. Confirmar que `com.luxtarlabs.sensitive` es suyo, o cambiar el ID en `app.config.ts` antes de firmar.
2. Cuenta de Expo del titular. En `sensitive-app`: `npx eas-cli@27.11.0 login`.
3. Apple Developer Program activo. Revisar la tarifa vigente y autorizar el gasto antes de un build de pago.
4. En el iPhone de prueba, activar el Modo de desarrollador si iOS lo pide.
5. Con la sesión ya abierta, el titular registra ese iPhone: `npx eas-cli@27.11.0 device:create`. Completa la página de Apple. El agente no lo hace.
6. Solo después de esa autorización: `npx eas-cli@27.11.0 build --platform ios --profile development`. Guardar el build ID. No publicar el enlace.
7. Instalar esa build en el iPhone registrado y anotar modelo, versión de iOS y build ID en este archivo.
8. PC y iPhone en la misma red: `npx expo start --dev-client`. Si la red local falla, el titular puede probar `--tunnel`.
9. No usar Expo Go. No ejecutar `eas submit` ni un perfil de tienda.

Android local, cuando existan JDK y SDK: definir `JAVA_HOME` y `ANDROID_HOME`, añadir `platform-tools` al PATH, y desde `sensitive-app` ejecutar `npx expo run:android`. La instalación solo cuenta si `adb devices` muestra el teléfono y la app arranca. Un emulador no valida sensación física.

## F03 — interfaz

La plantilla de Expo ya no es la pantalla de la app. Las rutas están en `src/app`, que es la raíz que usa esta plantilla. No se llamó a `expo-haptics`, `expo-local-authentication` ni `expo-sqlite`.

Decisiones:

- Tokens de `docs/04-diseno.md` en `src/theme/tokens.ts`. El texto claro sobre el violeta mide 3.39:1 y no llega a WCAG AA para texto normal. Los botones primarios usan texto `#100C16` sobre `#A855F7` (4.89:1). El texto claro sobre el fondo mide 16.57:1.
- Tipografía del sistema. Manrope está en SIL Open Font License y no se empaquetó: la marca sigue sin confirmar.
- Estado en Zustand, solo en memoria. Al recargar la web vuelve el onboarding. La persistencia es F04.
- Compatibilidad, lista vacía, carga y error son controles simulados. La pantalla lo dice. No leen el dispositivo.
- La demo visual no vibra. Si la preferencia de feedback está apagada, el botón queda desactivado.
- El bloqueo opcional se explica y no llama al sistema.
- Idiomas ES/EN con `fallbackLng: es`. El idioma tampoco se guarda al cerrar.

Comprobaciones del 2026-11-29, sin compilar Android ni iOS:

| Comando o recorrido | Resultado |
|---|---|
| `npm run typecheck` | Exit 0 |
| `npm run lint` | Exit 0 |
| Web `http://localhost:8091` | Onboarding, inicio, biblioteca, detalle, editor, favoritos y ajustes |
| Biblioteca vacía | Texto «Biblioteca vacía» |
| Búsqueda `zzzz` | Texto «Nada que mostrar» |
| Favoritos sin marcas | Texto «Sin favoritos» |
| Editor con nombre cambiado y Cancelar | Diálogo «Hay cambios sin guardar»; «Seguir editando» lo cierra |
| Favorito en el detalle | El botón pasa a «Quitar favorito» |
| Ajustes, English | La interfaz pasa a inglés, incluidas las pestañas |
| Ancho 390 px | Ajustes en inglés se lee sin cortar los botones |

El primer arranque web mostró pestañas con un glifo extra en el nombre accesible y el botón atrás decía `(tabs)`. Quedó corregido: las pestañas se llaman Inicio, Biblioteca, Favoritos y Ajustes, y el atrás del detalle dice `Inicio, back`. La palabra `back` la pone el navegador y sigue en inglés.

## F04 — dominio y persistencia

Los presets y las preferencias se guardan en SQLite. Las pantallas siguen con los mismos componentes. No se llamó a `expo-haptics`, `expo-local-authentication` ni se compiló Android o iOS.

Decisiones:

- El modelo está en `src/domain/preset.ts`: id UUID, nombre, forma `wave|pulse|rhythm`, intensidad visual entera de 0 a 100, favorito y `updatedAt` ISO. Zod 4 rechaza la entrada inválida. Una fila que no valida se omite al leer y la pantalla no se cae.
- La migración 1 crea `schema_migrations`, `presets` y `settings` dentro de una transacción. `presets` tiene `CHECK` de 0 a 100 y `favorite IN (0, 1)`. Las consultas van con parámetros.
- Los tres ejemplos se insertan solo cuando la versión 1 aún no está aplicada. El borrado elimina presets y preferencias y no los vuelve a crear.
- Los nombres iniciales siguen siendo `presets.wave`, `presets.pulse` y `presets.rhythm`, así el cambio de idioma los traduce. Si el editor guarda otro texto, se guarda ese texto. Ids `00000000-0000-4000-8000-000000000001`, `002` y `003`.
- Se guardan `onboarded`, `feedback_enabled`, `reduce_motion` y `language`. No se guardan la compatibilidad, la previsualización, el aviso ni el control simulado de la lista. No se guarda biometría.
- La raíz espera a la base antes de elegir onboarding o inicio. Si SQLite falla, se muestra el texto `errors.storage` y la pantalla sigue disponible.
- `metro.config.js` registra `.wasm` y las cabeceras `Cross-Origin-Opener-Policy: same-origin` y `Cross-Origin-Embedder-Policy: credentialless`. Sin eso, la web no resuelve `wa-sqlite.wasm`.

Comprobaciones del 2026-11-29:

| Comando o recorrido | Resultado |
|---|---|
| `npm test` | Exit 0. `tsx` 4.23.15. 14 pruebas, 0 fallos |
| `npm run typecheck` | Exit 0 |
| `npm run lint` | Exit 0 |
| Primer `expo start --web` | El bundle falló: no resolvió `./wa-sqlite/wa-sqlite.wasm` |
| Web tras `metro.config.js`, `http://localhost:8091` | Onboarding y biblioteca con Onda, Pulso y Ritmo |
| Favorito en Onda y recarga | Sigue en Favoritos. No vuelve el onboarding |
| English y recarga de Ajustes | La pantalla sigue en inglés y el preset se llama Wave |
| Eliminar datos y recarga | Vuelve el onboarding en español. Tras entrar, la biblioteca no muestra los tres patrones y dice «Nada que mostrar» |
| Android / iOS | No compilados |

Las 14 pruebas cubren nombre vacío, nombre de 61 caracteres, intensidad 101, -1 y 1.5, forma desconocida, id que no es UUID, fecha que no es ISO, fila ilegible omitida, borrado de presets y preferencias, y que una segunda migración no reinserta la semilla.

`npm install -D tsx` avisó que el postinstall de `esbuild@0.28.2` no estaba cubierto por `allowScripts`. Las pruebas se ejecutaron igual. `npm audit` sigue en 3 moderate. No se usó `--force`.

El aviso `This operation was aborted` de `expo-server` apareció una vez en el render del servidor. La app arrancó después. Es el mismo aviso de F03.

El editor no se recorrió en el navegador: el borrado dejó la biblioteca sin patrones y no hay pantalla para crear uno. El guardado del editor usa la misma escritura que el favorito, y esa escritura sí sobrevivió a la recarga.

## F05 — biblioteca, editor y visualizador

La biblioteca deja de simular la lista y muestra los patrones guardados. El editor y el detalle dibujan la forma y la intensidad. Ninguna de esas pantallas llama a `expo-haptics` ni a otro hardware. No se compiló Android ni iOS.

Decisiones:

- Crear un patrón inserta un preset visual nuevo, con UUID, forma `wave` e intensidad 40, y abre el editor. El nombre por defecto es «Patrón visual».
- La biblioteca vacía dice «Biblioteca vacía». Una búsqueda sin resultados sigue diciendo «Nada que mostrar».
- El editor cambia nombre, forma e intensidad y guarda en SQLite. La previsualización de esa pantalla es gráfica.
- La onda se mueve solo si la previsualización está en marcha, la pantalla está visible, la app está activa y el movimiento no está reducido. Al salir de inicio, detalle o editor, el estado vuelve a reposo. Al pasar a segundo plano, `AppState` también lo deja en reposo.
- La preferencia «Reducir movimiento» y la del sistema (`AccessibilityInfo`) detienen la animación. La figura sigue visible.

Comprobaciones del 2026-11-29:

| Comando o recorrido | Resultado |
|---|---|
| `npm test` | Exit 0. 20 pruebas, 0 fallos. Las nuevas cubren alta de un patrón, nombre en blanco, pausa al salir, segundo plano, movimiento reducido y reposo |
| `npm run typecheck` | Exit 0 |
| `npm run lint` | Exit 0 |
| Web `http://localhost:8091` | Inicio decía «No hay patrones visuales guardados». Biblioteca con «Crear patrón visual». Editor guardó Costa, Pulso e intensidad 50 |
| Previsualizar en el editor | El trazado visible se mueve y el texto dice «Previsualizando». El trazado de la pantalla que no está delante no se mueve |
| Salir del detalle con la previsualización en marcha | El texto pasa a «Pulso. En reposo» y el trazado deja de cambiar |
| Ajustes, «Movimiento reducido», y demo en inicio | El texto dice «Previsualizando» y «Movimiento reducido». El trazado no cambia durante 250 ms |
| Recarga | Sigue Costa, Pulso, intensidad 50 y movimiento reducido. La previsualización vuelve a «En reposo» |
| Búsqueda `zzzz` | «Nada que mostrar» |
| Android / iOS | No compilados |

El aviso `This operation was aborted` de `expo-server` volvió a aparecer en el render del servidor. La app arrancó después.

No se cambió la preferencia de movimiento del sistema operativo en el navegador. La pausa por esa preferencia queda cubierta por `AccessibilityInfo` y por la prueba de `shouldAnimatePreview`. La pausa al pasar la app a segundo plano se observó en esa misma prueba, no con un cambio real de pestaña.

## F06 — feedback breve de interfaz

La demo de inicio pide un solo impacto `Light` de `expo-haptics`. Las pantallas no importan ese módulo: pasan por `src/features/feedback/play.ts` y el adaptador `src/adapters/feedback/expoHaptics.ts`. El editor y el detalle siguen siendo gráficos. No hay patrón continuo, curva de intensidad ni efecto pensado para estimulación. No se compiló Android ni iOS.

Decisiones:

- Si la preferencia está apagada, no se llama al sistema y el botón queda desactivado.
- Si el entorno no tiene vibración, la figura sigue y el código es `UNSUPPORTED`.
- En web, que exista `navigator.vibrate` no confirma un motor: el estado queda `unknown`. En iOS y Android el estado también queda `unknown`, porque `expo-haptics` no dice si hay motor.
- Un intento interrumpido no programa otro. Volver a la pantalla o a primer plano no reanuda el toque.
- Android: el manifiesto de `expo-haptics` declara `VIBRATE`. La documentación del módulo recomienda `performAndroidHapticsAsync` para no usar ese permiso; esta fase usa el impacto común de una sola vez, no el efecto solo de Android.

Comprobaciones del 2026-11-29:

| Comando o recorrido | Resultado |
|---|---|
| `npm test` | Exit 0. 27 pruebas, 0 fallos. Las nuevas cubren preferencia apagada, entorno sin vibración, un solo toque, app inactiva e interrupción sin segundo disparo |
| `npm run typecheck` | Exit 0 |
| `npm run lint` | Exit 0 |
| Web, Chrome en Windows, `navigator.vibrate` presente | Compatibilidad «Desconocido». Un clic pidió `[40]` una vez. A los 700 ms seguía una sola llamada |
| Salir a la biblioteca y volver a inicio | El texto queda en «En reposo». La llamada sigue siendo una |
| Previsualizar en el detalle de Costa | La figura pasa a «Previsualizando» y no hay otra llamada a `vibrate` |
| Feedback desactivado | El botón «Demo visual breve» no acepta el clic y el texto avisa que la demo está desactivada. La llamada sigue siendo una. Después se volvió a dejar la preferencia en «Feedback permitido» |
| Android / iOS / llamada real | No comprobados |

El aviso `This operation was aborted` de `expo-server` apareció otra vez. La app arrancó después.

Limitaciones por dispositivo, sin ensayo físico:

| Entorno | Qué se puede afirmar |
|---|---|
| Chrome de escritorio en esta PC | La API aceptó un pulso de 40 ms. No hay evidencia de que algo se haya sentido |
| Safari en iOS | No expone `navigator.vibrate`. En web quedaría `unsupported` y solo la figura. No se abrió Safari |
| iPhone nativo | El impacto corresponde a `UIImpactFeedbackStyle.light`. iPad y otros equipos pueden no tener Taptic Engine. El simulador no vibra. No hay build |
| Android nativo | El mismo impacto usa `Vibrator` y el permiso `VIBRATE` del paquete. No hay JDK, SDK ni teléfono |
| Llamada o bloqueo de app | Se modela como salida de primer plano y no reanuda el toque. No se hizo una llamada |

## F07 — privacidad local

Favoritos, idioma, ajustes y borrado ya se guardaban. Esta fase añade el bloqueo opcional y cierra los recorridos de Q07–Q12 en web y en pruebas. No hay cuentas, analítica ni llamadas de red en `src`. No se guarda huella ni rostro. La preferencia `lock_enabled` es un sí o no en SQLite. SecureStore no se usa.

El botón de ajustes solo enciende el bloqueo si `expo-local-authentication` confirma hardware y una identidad registrada, y después el sistema acepta el desbloqueo. En esta PC `hasHardwareAsync` responde `false`, así que el bloqueo queda apagado. Cancelar el aviso del sistema tampoco lo enciende. Si el bloqueo ya estaba activo y el usuario cancela al volver, la demo sigue cubierta y el botón «Continuar sin bloqueo» la abre y apaga la preferencia. Salir de primer plano vuelve a pedir el desbloqueo. Esa pantalla no se mostró aquí porque el bloqueo nunca llegó a guardarse.

`app.json` añade el plugin `expo-local-authentication` con el texto de Face ID en español. No se compiló, así que el permiso no está instalado en un teléfono. Android ya declara `USE_BIOMETRIC` y `USE_FINGERPRINT` en el manifiesto del módulo.

Comprobaciones del 2026-11-29:

| Comando o recorrido | Resultado |
|---|---|
| `npm test` | Exit 0. 32 pruebas, 0 fallos. Las nuevas cubren cancelación, sensor ausente, confirmación del sistema y un valor de bloqueo inválido que no cambia el resto |
| `npm run typecheck` | Exit 0 |
| `npm run lint` | Exit 0 |
| Web, favorito de Costa y recarga | Favoritos muestra Costa. Quitar el favorito deja «Sin favoritos» y la recarga sigue vacía |
| Web, English y recarga | Ajustes queda en «Settings» y «Turn lock on». Se volvió a dejar Español |
| Web, «Activar bloqueo» | El texto dice que este entorno no tiene desbloqueo. El botón sigue en «Activar bloqueo» |
| Web, nombre vacío en el editor | «El nombre necesita entre 1 y 60 caracteres.» Costa seguía en la biblioteca |
| Web, cancelar borrado | El diálogo se cierra y Costa sigue |
| Web, confirmar borrado y recargar | Vuelve el onboarding. Costa no está. Los tres ejemplos no regresan. Después se pulsó «Entrar a la demo» con feedback permitido, así que la app queda otra vez dentro y la biblioteca vacía. El movimiento reducido volvió a permitido |
| Vista 390 px y zoom 1.75 en Ajustes | 10 controles, ninguno por debajo de 44 px, sin recorte horizontal |
| Android / iOS / diálogo biométrico real | No comprobados |

El aviso `This operation was aborted` de `expo-server` apareció otra vez. La app arrancó después.

Cancelar el editor abierto por URL directa mostró que no había una pantalla anterior para `GO_BACK`. El nombre inválido no se guardó. No se cambió el editor.

## F08 — revisión

Revisión del árbol de trabajo de `sensitive-app` sobre `master`, commit base `148d0d2`. Los cambios de F01 a F07 siguen sin commit. No se compiló Android ni iOS. No se aplicó `npm audit fix`.

| Comando | Resultado |
|---|---|
| `npm test` | Exit 0. 32 pruebas, 0 fallos, 0 omitidas. Duración 325 ms |
| `npm run typecheck` | Exit 0 |
| `npm run lint` | Exit 0 |
| `npm run doctor` | Exit 0. 20/20 |
| `npm audit` | Exit 1. 3 moderate, 0 high, 0 critical. `minimatch` a través de `@expo/fingerprint` y `expo`. El arreglo con `--force` instalaría Expo 52. No se aplicó |
| Claves ES/EN | 132 y 132, sin claves solo en un idioma |

Arquitectura que se sostiene en el código: las pantallas no importan `expo-haptics` ni `expo-local-authentication`. Esos módulos están en `src/adapters/feedback/expoHaptics.ts` y `src/adapters/privacy/localAuth.ts`. No hay `fetch` en `src`. No hay cuentas ni analítica. SQLite usa consultas con parámetros. El borrado no reinserta los ejemplos. La biometría no se guarda. `eas.json` queda en distribución interna y no tiene perfil de envío.

| Severidad | Hallazgo | Cómo se reproduce |
|---|---|---|
| Media | No hay GitHub Actions ni script `test:ci`. `docs/05-calidad.md` pide Jest, React Native Testing Library, Node fijado y `npm ci`. Lo que corre es `tsx` con `node:test` | No existe `.github/workflows` en el workspace. `package.json` no tiene `test:ci` |
| Media | Faltan Q01 y la evidencia física de Q02–Q06 y Q11 | No hay JDK, SDK, adb ni build ID. La tabla de evidencias físicas sigue vacía |
| Baja | Cancelar o guardar el editor llama a `router.back()` | En F07, abrir `/editor/<id>` por URL, cambiar el nombre y pulsar Cancelar mostró que `GO_BACK` no tenía pantalla anterior. No se repitió en este pase |
| Baja | El aviso «Sin conexión» aparece también con red | `Screen` pinta `status.offline` en cada pantalla. Las funciones locales siguen disponibles |
| Baja | Tres avisos moderate de `minimatch` | `npm audit` exit 1. Forzar el arreglo baja Expo de 58 a 52 |

Puertas: G1 está verde en esta PC y no tiene CI. G2 no tiene teléfonos. G3 queda en esta revisión, sin ensayo de accesibilidad en un dispositivo. G4 y G5 corresponden a F09.

Evidencia física que hace falta antes de dar por buenos los casos de dispositivo: un Android y un iPhone, con modelo, versión del sistema, build ID, commit y fecha. Casos: Q01 arranque, Q02 sin vibración, Q03 feedback apagado, Q04 un solo toque, Q05 salir o bloquear, Q06 llamada sin reanudación, Q11 cancelar la biometría y sensor ausente. Un simulador no cierra esos casos.

## Emulador Android

El 2026-11-29 se instaló Microsoft OpenJDK 17.0.21.1 y el Android SDK de línea de comandos. `JAVA_HOME` queda en `C:\Program Files\Microsoft\jdk-17.0.21.103-hotspot`. `ANDROID_HOME` y `ANDROID_SDK_ROOT` quedan en `C:\Users\luigg\AppData\Local\Android\Sdk`. WHPX está usable. El AVD `sensitive_api36` arrancó: `sdk_gphone64_x86_64`, Android 16, API 36, `emulator-5554`.

La compilación dentro de OneDrive falló: ninja no puede crear rutas de más de 260 caracteres. La misma app compiló desde `C:\s` con `npx expo run:android`. `BUILD SUCCESSFUL` en 1 min 34 s. El paquete `com.luxtarlabs.sensitive` quedó instalado y `MainActivity` en primer plano. La carpeta `android` del proyecto original está en `.gitignore`. Los scripts `android` e `ios` de `package.json` se dejaron como `expo start`.

Recorrido en el emulador, leído con `uiautomator`:

| Paso | Resultado |
|---|---|
| Primer arranque | Onboarding en español, con «Entrar a la demo» |
| Entrar | Inicio. Compatibilidad «Desconocido». Figura «Onda. En reposo» |
| Demo visual breve | Pasa a «Previsualizando» y dice que se pidió un toque. Un segundo después el aviso sigue siendo uno. `logcat` no mostró `Vibrator` |
| Ir a Biblioteca y volver | «Onda. En reposo». La biblioteca muestra Onda 40, Pulso 55 y Ritmo 30 |
| Activar bloqueo | «Este entorno no tiene desbloqueo del sistema. El bloqueo sigue desactivado.» El botón sigue en «Activar bloqueo». No aparece «Demo bloqueada» |

Esto no cierra Q01 ni los casos físicos. El emulador no sustituye un teléfono: no hay sensación, ni llamada, ni diálogo biométrico.

## Entorno que sigue faltando

| Herramienta | Resultado |
|---|---|
| Java / JDK | Microsoft OpenJDK 17.0.21.1. `JAVA_HOME` definido para el usuario |
| Android SDK / adb | SDK en `%LOCALAPPDATA%\Android\Sdk`. `adb` y `emulator` instalados. AVD `sensitive_api36` arrancó |
| Dispositivo Android | No hay teléfono. El emulador no cuenta como dispositivo físico |
| Cuenta Expo / Apple Developer | No comprobadas |

## Comprobaciones de F01

| Comando | Resultado |
|---|---|
| `npx expo install --check` | Exit 0. Dependencias al día |
| `npm run typecheck` | Exit 0 |
| `npm run lint` | Exit 0 |
| `npm run doctor` | Exit 0. 20/20 checks |
| `npm audit` | 3 moderate, 0 high, 0 critical. No se aplicó `--force` |

El primer typecheck y el primer lint fallaron por la plantilla y por el tipo de `app.config.ts`. Correcciones hechas, todas de tipos o de la regla de lint, sin cambiar el producto:

- `app.config.ts` asegura `name` y `slug`.
- Declaraciones para `*.css` y `*.module.css`.
- En la pestaña web de ejemplo, el spread hacia `Pressable` queda tipado como `PressableProps`.
- La hidratación web de la plantilla difiere `setState` con `setTimeout` para cumplir `react-hooks/set-state-in-effect`.

## Riesgos
- Sin JDK ni Android SDK no hay `expo run:android`. La instalación de F02 no está hecha.
- OneDrive puede bloquear archivos durante Metro o una compilación nativa.
- El ID de aplicación puede tener que cambiar si la titularidad no es `com.luxtarlabs`.
- No hay workflow de CI. Un clon nuevo no ejecuta solo las pruebas.
- Sin un teléfono no hay evidencia física. El emulador `sensitive_api36` arrancó el 2026-11-29 y no cierra vibración, llamada ni biometría.
- `expo-dev-client` impide usar Expo Go para validar. Hace falta una development build.
- iOS no se compila en esta PC. Hace falta EAS, cuenta de Expo y Apple Developer, con autorización de gasto.

## Bloqueos que siguen abiertos
1. Instalar el JDK que indique la guía vigente de Expo SDK 58 y definir `JAVA_HOME`.
2. Instalar Android Studio y el SDK, definir `ANDROID_HOME` y añadir `platform-tools` al PATH.
3. Confirmar o sustituir `com.luxtarlabs.sensitive` antes de una build que firme la app.
4. Para iOS: el titular inicia sesión en EAS y autoriza el gasto. El agente no usa credenciales ni declara el dispositivo instalado.

## Registro de entregas
| Fecha | Agente | Fase | Rama/commit | Comandos/resultados | Bloqueos | Siguiente acción |
|---|---|---|---|---|---|---|
| 2026-11-29 | Coordinador | F00 | Sin Git | Node v24.22.1, npm 11.19.1, Git 2.54.0.windows.1. Java y adb ausentes | JDK, SDK, adb | F01 |
| 2026-11-29 | Plataforma | F01 | `sensitive-app` `master`, base `148d0d2`; cambios F01 sin commit | create-expo-app default@sdk-58. expo install de módulos nativos. doctor 20/20, lint 0, typecheck 0. IDs provisionales resueltos | JDK, Android SDK, adb, titularidad del ID, OneDrive | Prompt F02. No compilar hasta el SDK |
| 2026-11-29 | Plataforma | F02 | `sensitive-app` `master`, base `148d0d2`; `eas.json` sin commit | `java` y `adb` no reconocidos. `ANDROID_HOME` vacío. `expo run:android` no ejecutado. eas-cli 27.11.0. `eas config` exit 1 por falta de cuenta. Esquema local de eas.json válido. Sin build ID | JDK, Android SDK, adb, cuenta Expo, Apple Developer, gasto, titularidad del ID | El titular completa los pasos de iOS o instala el SDK |
| 2026-11-29 | UI | F03 | `sensitive-app` `master`, base `148d0d2`; UI sin commit | typecheck 0, lint 0. Web en localhost:8091: onboarding, vacíos, búsqueda, detalle, diálogo de cambios, idioma EN, ancho 390. Sin `expo-haptics`. Sin build nativa | Persistencia, hardware, JDK/SDK | Prompt F04. No ampliar estilos ni la config EAS |
| 2026-11-29 | Dominio | F04 | `sensitive-app` `master`, base `148d0d2`; F04 sin commit | `npm test` exit 0, 14/14. typecheck 0, lint 0. Web: favorito, idioma y borrado sobreviven a la recarga. Sin `expo-haptics`. Sin build nativa | JDK, Android SDK, adb, cuenta Expo, Apple Developer | Prompt F05. No compilar ni llamar al hardware |
| 2026-11-29 | UI | F05 | `sensitive-app` `master`, base `148d0d2`; F05 sin commit | `npm test` exit 0, 20/20. typecheck 0, lint 0. Web: crear Costa, Pulso 50, previsualizar, pausar al salir, movimiento reducido y recarga. Sin `expo-haptics`. Sin build nativa | JDK, Android SDK, adb, cuenta Expo, Apple Developer, sensación física | Prompt F06. No optimizar para estimulación íntima |
| 2026-11-29 | Compatibilidad | F06 | `sensitive-app` `master`, base `148d0d2`; F06 sin commit | `npm test` exit 0, 27/27. typecheck 0, lint 0. Web: un `vibrate([40])`, sin repetición al volver, detalle sin toque, preferencia apagada bloquea el botón. Sin build ni teléfono | JDK, Android SDK, adb, sensación física, llamada real | Prompt F07. No cuentas ni telemetría |
| 2026-11-29 | Privacidad | F07 | `sensitive-app` `master`, base `148d0d2`; F07 sin commit | `npm test` exit 0, 32/32. typecheck 0, lint 0. Web: favorito, ES/EN, nombre inválido, cancelar y confirmar borrado, bloqueo no disponible. Sin build ni biometría | JDK, Android SDK, adb, diálogo biométrico real | Prompt F08. No publicar |
| 2026-11-29 | QA | F08 | `sensitive-app` `master`, base `148d0d2`; sin commit | `npm test` exit 0, 32/32. typecheck 0, lint 0, doctor 20/20. `npm audit` exit 1, 3 moderate. Sin `.github/workflows`. Sin build | CI, JDK, SDK, adb, dos teléfonos, build ID | Prompt F09. No publicar ni ocultar finalidad |
| 2026-11-29 | Háptica | Auditoría | `sensitive-app` `master`, base `148d0d2`; sin commit | Patrón único, un ciclo breve, Skia en nativo y SVG en web. Pruebas de dominio. Sin teléfono | Sensación física no medida. Core Haptics y amplitud de VibrationEffect no están en este cliente | No declarar sincronía física |

## Auditoría háptica

Informe: `docs/haptic-audit.md`.

La figura sale de los eventos del patrón. La demo física es un ciclo y se corta al detener, al salir o al cambiar un control. La amplitud en pantalla es un valor de 0 a 100, no la fuerza del motor. En iPhone la vibración del sistema dura unos 400 ms y no se puede graduar. En Android se pide la duración, sin amplitud de `VibrationEffect`.

No se comprobó en un teléfono. No hay sincronía física declarada.

## Evidencias físicas
| Modelo | OS | Build ID | Caso QA | Resultado | Fecha | Observaciones |
|---|---|---|---|---|---|---|
| sdk_gphone64_x86_64 | Android 16, API 36 | Sin build ID de tienda. APK local de debug | UI en emulador | Arrancó. No es un teléfono | 2026-11-29 | Onboarding, inicio, biblioteca con tres ejemplos, un aviso de toque, reposo al salir, bloqueo no disponible. Sin vibración confirmada |
