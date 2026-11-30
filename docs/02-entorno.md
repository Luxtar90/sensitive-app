# 02 — Entorno Windows y pruebas multiplataforma

## Requisitos
Instala Git, Cursor, Node LTS compatible con el SDK Expo elegido, Android Studio, Android SDK y JDK que exija esa versión. Configura ANDROID_HOME y agrega platform-tools al PATH siguiendo la guía Expo. Usa PowerShell, un Android real y un iPhone real. Un emulador Android sirve para UI; no valida sensación física. No hay simulador Xcode local para Windows.

## Fase A: verificar herramientas
```powershell
node --version
npm --version
git --version
java -version
adb version
adb devices
```
Si falla una herramienta, corrige PATH/instalación antes de continuar. Registra versiones. Activa depuración USB solo en tu Android de prueba y acepta su huella de autorización.

## Fase B: iniciar proyecto
En una carpeta hermana vacía, para evitar conflicto con los documentos existentes:
```powershell
npx create-expo-app@latest sensitive-app
cd sensitive-app
npx expo install expo-dev-client expo-localization expo-sqlite expo-secure-store expo-local-authentication expo-haptics react-native-reanimated react-native-gesture-handler react-native-svg
npm install zustand zod i18next react-i18next
npx expo install --check
npx expo-doctor
```
Verifica la plantilla y Expo Router antes de instalar duplicados. Agrega Skia solo si SVG no cubre la visualización; verifica dependencias peer como worklets según SDK. Copia README, AGENTS.md, docs y .cursor al proyecto generado sin sobrescribir configuración válida. Usa npm y conserva package-lock.json. Define IDs únicos de aplicación en app.config.ts, por ejemplo com.luxtarlabs.sensitive (provisional, confirmar titularidad).

## Fase C: Android
```powershell
npx expo run:android
npx expo start --dev-client
```
Si ya existe build instalada, basta iniciar Metro. Si cambian dependencias nativas, recompila. Usa Android Studio Logcat para errores nativos. No confundas la consola JS con logs de hardware.

## Fase D: EAS e iPhone
Requiere cuenta Expo y Apple Developer Program activo para el flujo de dispositivo físico. Verifica tarifas vigentes y autoriza gastos. El titular completa autenticación y registro del dispositivo, no el agente.
```powershell
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile development
npx expo start --dev-client
```
Instala desde el enlace de build en el iPhone registrado; habilita Developer Mode si el sistema lo exige. Conecta ambos teléfonos y PC a una red accesible. Si LAN falla, revisa firewall y prueba `npx expo start --dev-client --tunnel`. El túnel requiere conectividad externa. No compartas credenciales ni enlaces privados públicamente.

## eas.json de referencia
```json
{
  "build": {
    "development": {"developmentClient": true, "distribution": "internal", "android": {"buildType": "apk"}, "ios": {"simulator": false}},
    "preview": {"distribution": "internal", "android": {"buildType": "apk"}},
    "production": {"autoIncrement": true}
  }
}
```
Conservar cualquier configuración generada que resulte necesaria. El perfil production no autoriza distribución.

## Matriz de cambios
| Cambio | Acción |
|---|---|
| TS, estilos, traducciones | Fast Refresh / recargar Metro |
| Módulo nativo o dependencia nativa | Nueva build |
| Firma o dispositivo iOS nuevo | Actualizar provisioning y recompilar o refirmar según EAS |
| Prueba sin Metro | Build preview interna, con autorización |

No se puede depurar Swift localmente en Windows con Xcode; utiliza logs de EAS y pruebas en iPhone. Opcionalmente contrata acceso remoto a Mac si hace falta depuración profunda. No es requisito para el flujo básico.
